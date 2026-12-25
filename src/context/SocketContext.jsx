import React, {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  useCallback,
} from 'react'
import { useAuth } from './AuthContext'

const SocketContext = createContext(null)

const API_BASE = (
  import.meta.env.VITE_API_URL ||
  'https://fezher-api.fietprojects.workers.dev'
).replace(/\/+$/, '')

export function SocketProvider({ children }) {
  const { isAuthenticated } = useAuth()

  const [socket, setSocket] = useState(null)
  const [isConnected, setIsConnected] = useState(false)
  const [connectionStatus, setConnectionStatus] = useState('offline')

  const socketRef = useRef(null)
  const listenersRef = useRef(new Map())

  useEffect(() => {
    if (!isAuthenticated) {
      setSocket(null)
      setIsConnected(false)
      setConnectionStatus('offline')
      return
    }

    let active = true
    let reconnectTimer = null
    let heartbeatTimer = null
    let retryDelay = 1000

    const clearHeartbeat = () => {
      if (heartbeatTimer) {
        window.clearInterval(heartbeatTimer)
        heartbeatTimer = null
      }
    }

    const scheduleReconnect = () => {
      if (!active || reconnectTimer) return

      setIsConnected(false)
      setConnectionStatus('connecting')
      clearHeartbeat()

      reconnectTimer = window.setTimeout(() => {
        reconnectTimer = null
        connect()
      }, retryDelay)

      retryDelay = Math.min(retryDelay * 2, 15000)
    }

    const connect = async () => {
      if (!active) return

      const token = localStorage.getItem('authToken')

      if (!token) {
        setIsConnected(false)
        setConnectionStatus('offline')
        return
      }

      try {
        setConnectionStatus('connecting')

        const ticketResponse = await fetch(
          `${API_BASE}/api/realtime/ticket`,
          {
            method: 'POST',
            headers: {
              Authorization: `Bearer ${token}`,
              'Content-Type': 'application/json',
            },
          }
        )

        const ticketData = await ticketResponse.json()

        if (!ticketResponse.ok || !ticketData.ticket) {
          throw new Error(
            ticketData.error ||
            'Could not obtain a real-time connection ticket.'
          )
        }

        if (!active) return

        const wsUrl = new URL('/api/realtime/connect', API_BASE)
        wsUrl.protocol = wsUrl.protocol === 'https:' ? 'wss:' : 'ws:'
        wsUrl.searchParams.set('ticket', ticketData.ticket)

        const ws = new WebSocket(wsUrl.toString())
        socketRef.current = ws
        setSocket(ws)

        ws.onmessage = (message) => {
          if (!active) return
          if (message.data === 'pong') return

          let payload

          try {
            payload = JSON.parse(message.data)
          } catch {
            return
          }

          if (payload.event === 'connected') {
            retryDelay = 1000
            setIsConnected(true)
            setConnectionStatus('connected')

            clearHeartbeat()

            heartbeatTimer = window.setInterval(() => {
              if (ws.readyState === WebSocket.OPEN) {
                ws.send('ping')
              }
            }, 25000)
          }

          const callbacks = listenersRef.current.get(payload.event)

          if (callbacks) {
            callbacks.forEach((callback) => {
              try {
                callback(payload.data)
              } catch (error) {
                console.error('Real-time event handler error:', error)
              }
            })
          }
        }

        ws.onclose = () => {
          if (!active || socketRef.current !== ws) return

          socketRef.current = null
          setSocket(null)
          setIsConnected(false)
          clearHeartbeat()
          scheduleReconnect()
        }

        ws.onerror = () => {
          if (ws.readyState !== WebSocket.CLOSED) {
            ws.close()
          }
        }
      } catch (error) {
        if (!active) return

        console.error('Real-time connection error:', error)
        scheduleReconnect()
      }
    }

    connect()

    return () => {
      active = false

      if (reconnectTimer) {
        window.clearTimeout(reconnectTimer)
      }

      clearHeartbeat()

      if (socketRef.current) {
        const currentSocket = socketRef.current
        socketRef.current = null
        currentSocket.close()
      }
    }
  }, [isAuthenticated])

  const emit = useCallback((event, data) => {
    const currentSocket = socketRef.current

    if (
      currentSocket &&
      currentSocket.readyState === WebSocket.OPEN &&
      isConnected
    ) {
      currentSocket.send(JSON.stringify({ event, data }))
    }
  }, [isConnected])

  const on = useCallback((event, callback) => {
    if (!listenersRef.current.has(event)) {
      listenersRef.current.set(event, new Set())
    }

    listenersRef.current.get(event).add(callback)
  }, [])

  const off = useCallback((event, callback) => {
    const callbacks = listenersRef.current.get(event)

    if (!callbacks) return

    if (callback) {
      callbacks.delete(callback)
    } else {
      callbacks.clear()
    }

    if (callbacks.size === 0) {
      listenersRef.current.delete(event)
    }
  }, [])

  return (
    <SocketContext.Provider
      value={{
        socket,
        isConnected,
        connectionStatus,
        emit,
        on,
        off,
      }}
    >
      {children}
    </SocketContext.Provider>
  )
}

export function useSocket() {
  const context = useContext(SocketContext)

  if (!context) {
    throw new Error('useSocket must be used within a SocketProvider')
  }

  return context
}

export default SocketContext
