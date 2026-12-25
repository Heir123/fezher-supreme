import { DurableObject } from "cloudflare:workers";

const ALLOWED_RESOURCES = new Set([
  "people",
  "attendance_groups",
  "attendance_memberships",
  "attendance_records",
]);

const ALLOWED_ACTIONS = new Set([
  "created",
  "updated",
  "deactivated",
  "saved",
  "ended",
]);

export class FezherRealtimeHub extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.ctx = ctx;
    this.env = env;
  }

  async fetch(request) {
    const url = new URL(request.url);

    // Authenticated Worker-to-Durable-Object broadcast.
    if (
      url.pathname === "/_internal/broadcast" &&
      request.method === "POST"
    ) {
      return this.handleInternalBroadcast(request);
    }

    // Browser WebSocket connection.
    if (request.headers.get("Upgrade")?.toLowerCase() !== "websocket") {
      return new Response("WebSocket upgrade required", { status: 426 });
    }

    const ticket = url.searchParams.get("ticket");
    let claims;

    try {
      claims = await verifyRealtimeTicket(ticket, this.env.JWT_SECRET);
    } catch {
      return new Response("Unauthorized", { status: 401 });
    }

    if (
      claims.purpose !== "realtime" ||
      claims.aud !== "fezher-realtime" ||
      !claims.organizationId ||
      !claims.userId ||
      !claims.jti
    ) {
      return new Response("Invalid ticket claims", { status: 401 });
    }

    // Consume each ticket once, even if two connections arrive together.
    const consumed = await this.ctx.storage.transaction(async (txn) => {
      const key = `used-ticket:${claims.jti}`;

      if (await txn.get(key)) return false;

      await txn.put(key, true, { expirationTtl: 120 });
      return true;
    });

    if (!consumed) {
      return new Response("Ticket already used", { status: 401 });
    }

    const pair = new WebSocketPair();
    const [client, server] = Object.values(pair);

    this.ctx.acceptWebSocket(server);

    server.serializeAttachment({
      organizationId: String(claims.organizationId),
      userId: String(claims.userId),
    });

    server.send(JSON.stringify({
      event: "connected",
      data: {
        organizationId: String(claims.organizationId),
      },
    }));

    return new Response(null, {
      status: 101,
      webSocket: client,
    });
  }

  async handleInternalBroadcast(request) {
    const authorization = request.headers.get("Authorization") || "";

    if (!authorization.startsWith("Bearer ")) {
      return new Response("Unauthorized", { status: 401 });
    }

    let claims;

    try {
      claims = await verifyRealtimeTicket(
        authorization.substring(7).trim(),
        this.env.JWT_SECRET
      );
    } catch {
      return new Response("Unauthorized", { status: 401 });
    }

    if (
      claims.purpose !== "realtime-broadcast" ||
      claims.aud !== "fezher-realtime-internal" ||
      !claims.organizationId ||
      claims.event !== "data_changed"
    ) {
      return new Response("Invalid broadcast claims", { status: 401 });
    }

    const data = claims.data;

    if (
      !data ||
      typeof data !== "object" ||
      !ALLOWED_RESOURCES.has(data.resource) ||
      !ALLOWED_ACTIONS.has(data.action) ||
      (
        data.recordId !== undefined &&
        (
          typeof data.recordId !== "string" ||
          data.recordId.length > 128
        )
      )
    ) {
      return new Response("Invalid broadcast data", { status: 400 });
    }

    const organizationId = String(claims.organizationId);

    let delivered = 0;

    for (const ws of this.ctx.getWebSockets()) {
      try {
        const attachment = ws.deserializeAttachment();

        if (
          !attachment ||
          String(attachment.organizationId) !== organizationId
        ) {
          continue;
        }

        ws.send(JSON.stringify({
          event: "data_changed",
          data: {
            resource: data.resource,
            action: data.action,
            ...(data.recordId ? { recordId: data.recordId } : {}),
          },
        }));

        delivered += 1;
      } catch {
        // A disconnected or stale socket must not interrupt other clients.
      }
    }

    return Response.json({
      success: true,
      delivered,
    });
  }

  async webSocketMessage(ws, message) {
    if (message === "ping") {
      ws.send("pong");
    }
  }

  async webSocketClose(ws, code, reason) {
    ws.close(code, reason);
  }

  async webSocketError(ws) {
    ws.close(1011, "WebSocket error");
  }
}

async function verifyRealtimeTicket(token, secret) {
  if (!token || !secret) throw new Error("Missing ticket or secret");

  const parts = token.split(".");
  if (parts.length !== 3) throw new Error("Invalid token");

  const [header, payload, signature] = parts;

  const headerData = JSON.parse(
    new TextDecoder().decode(decodeBase64Url(header))
  );

  if (headerData.alg !== "HS256" || headerData.typ !== "JWT") {
    throw new Error("Unsupported token");
  }

  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["verify"]
  );

  const valid = await crypto.subtle.verify(
    "HMAC",
    key,
    decodeBase64Url(signature),
    new TextEncoder().encode(`${header}.${payload}`)
  );

  if (!valid) throw new Error("Invalid signature");

  const claims = JSON.parse(
    new TextDecoder().decode(decodeBase64Url(payload))
  );

  if (!claims.exp || claims.exp <= Math.floor(Date.now() / 1000)) {
    throw new Error("Expired ticket");
  }

  return claims;
}

function decodeBase64Url(value) {
  const normalized = value.replace(/-/g, "+").replace(/_/g, "/");
  const padded = normalized.padEnd(
    normalized.length + ((4 - (normalized.length % 4)) % 4),
    "="
  );

  const binary = atob(padded);

  return Uint8Array.from(
    binary,
    (character) => character.charCodeAt(0)
  );
}
