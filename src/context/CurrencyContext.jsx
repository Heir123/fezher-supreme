import React, {
  createContext,
  useState,
  useContext,
  useEffect,
  useCallback,
} from 'react'

const CurrencyContext = createContext()

const DEFAULT_CURRENCY = 'USD'
const DEFAULT_SYMBOL = '$'

const CURRENCY_SYMBOLS = {
  USD: '$',
  EUR: '€',
  GBP: '£',
  NGN: '₦',
  KES: 'KSh',
  ZAR: 'R',
  CAD: 'C$',
  AUD: 'A$',
  JPY: '¥',
  CNY: '¥',
  INR: '₹',
  BRL: 'R$',
  MXN: 'MX$',
  BWP: 'P',
  ZMW: 'ZK',
}

export const SUPPORTED_CURRENCIES = [
  { code: 'USD', name: 'US Dollar', symbol: '$' },
  { code: 'EUR', name: 'Euro', symbol: '€' },
  { code: 'GBP', name: 'British Pound', symbol: '£' },
  { code: 'NGN', name: 'Nigerian Naira', symbol: '₦' },
  { code: 'KES', name: 'Kenyan Shilling', symbol: 'KSh' },
  { code: 'ZAR', name: 'South African Rand', symbol: 'R' },
  { code: 'CAD', name: 'Canadian Dollar', symbol: 'C$' },
  { code: 'AUD', name: 'Australian Dollar', symbol: 'A$' },
  { code: 'JPY', name: 'Japanese Yen', symbol: '¥' },
  { code: 'CNY', name: 'Chinese Yuan', symbol: '¥' },
  { code: 'INR', name: 'Indian Rupee', symbol: '₹' },
  { code: 'BRL', name: 'Brazilian Real', symbol: 'R$' },
  { code: 'MXN', name: 'Mexican Peso', symbol: 'MX$' },
  { code: 'BWP', name: 'Botswana Pula', symbol: 'P' },
  { code: 'ZMW', name: 'Zambian Kwacha', symbol: 'ZK' },
]

function getSymbol(code) {
  if (!code) return DEFAULT_SYMBOL

  return CURRENCY_SYMBOLS[String(code).toUpperCase()] || DEFAULT_SYMBOL
}

export function CurrencyProvider({ children }) {
  const [currency, setCurrencyState] = useState(DEFAULT_CURRENCY)
  const [symbol, setSymbolState] = useState(DEFAULT_SYMBOL)

  // Reserved for future live exchange-rate support.
  const [rates, setRates] = useState({})
  const [loading, setLoading] = useState(false)

  /*
   * Load the organization currency from localStorage.
   *
   * USD remains the fallback when:
   * - the user is not logged in
   * - organization data does not exist
   * - organization data is invalid
   * - the organization has no currency configured
   */
  const loadOrganizationCurrency = useCallback(() => {
    try {
      const orgData = localStorage.getItem('organizationData')

      if (!orgData) {
        setCurrencyState(DEFAULT_CURRENCY)
        setSymbolState(DEFAULT_SYMBOL)
        return
      }

      const org = JSON.parse(orgData)

      const organizationCurrency = String(
        org?.currency || DEFAULT_CURRENCY
      ).toUpperCase()

      const organizationSymbol =
        org?.currency_symbol || getSymbol(organizationCurrency)

      setCurrencyState(organizationCurrency)
      setSymbolState(organizationSymbol)
    } catch (error) {
      console.error('Error loading organization currency:', error)

      setCurrencyState(DEFAULT_CURRENCY)
      setSymbolState(DEFAULT_SYMBOL)
    }
  }, [])

  useEffect(() => {
    loadOrganizationCurrency()

    /*
     * Allows the login/logout flow or another component to tell the
     * currency provider that organization data has changed.
     */
    const handleOrganizationCurrencyChange = () => {
      loadOrganizationCurrency()
    }

    window.addEventListener(
      'organizationCurrencyChanged',
      handleOrganizationCurrencyChange
    )

    window.addEventListener(
      'organizationChanged',
      handleOrganizationCurrencyChange
    )

    window.addEventListener(
      'storage',
      handleOrganizationCurrencyChange
    )

    return () => {
      window.removeEventListener(
        'organizationCurrencyChanged',
        handleOrganizationCurrencyChange
      )

      window.removeEventListener(
        'organizationChanged',
        handleOrganizationCurrencyChange
      )

      window.removeEventListener(
        'storage',
        handleOrganizationCurrencyChange
      )
    }
  }, [loadOrganizationCurrency])

  /*
   * Update currency inside the React application.
   */
  const setCurrency = useCallback((code) => {
    const normalizedCode = String(code || DEFAULT_CURRENCY).toUpperCase()

    setCurrencyState(normalizedCode)
    setSymbolState(getSymbol(normalizedCode))
  }, [])

  /*
   * Update symbol manually when needed.
   */
  const setSymbol = useCallback((value) => {
    setSymbolState(value || DEFAULT_SYMBOL)
  }, [])

  /*
   * Format money using the currently selected organization currency.
   */
  const formatCurrency = useCallback(
    (amount, code = null) => {
      const currencyCode = String(
        code || currency || DEFAULT_CURRENCY
      ).toUpperCase()

      const currencySymbol = getSymbol(currencyCode)

      if (
        amount === null ||
        amount === undefined ||
        amount === '' ||
        Number.isNaN(Number(amount))
      ) {
        return `${currencySymbol}0.00`
      }

      const numericAmount = Number(amount)

      try {
        return new Intl.NumberFormat('en-US', {
          style: 'currency',
          currency: currencyCode,
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        }).format(numericAmount)
      } catch (error) {
        return `${currencySymbol}${numericAmount.toFixed(2)}`
      }
    },
    [currency]
  )

  /*
   * Currency conversion foundation.
   *
   * Until live exchange rates are introduced, values are returned
   * unchanged when converting between currencies.
   *
   * This prevents us from inventing exchange rates.
   */
  const convertCurrency = useCallback(
    (amount, fromCurrency, toCurrency) => {
      if (
        amount === null ||
        amount === undefined ||
        Number.isNaN(Number(amount))
      ) {
        return 0
      }

      const from = String(
        fromCurrency || currency || DEFAULT_CURRENCY
      ).toUpperCase()

      const to = String(
        toCurrency || currency || DEFAULT_CURRENCY
      ).toUpperCase()

      const numericAmount = Number(amount)

      if (from === to) {
        return numericAmount
      }

      /*
       * Real exchange-rate conversion will be added here later.
       * For now, never silently apply an incorrect exchange rate.
       */
      return numericAmount
    },
    [currency]
  )

  const value = {
    currency,
    symbol,
    setCurrency,
    setSymbol,
    formatCurrency,
    convertCurrency,
    getSymbol,
    rates,
    setRates,
    loading,
    setLoading,
    supportedCurrencies: SUPPORTED_CURRENCIES,
    defaultCurrency: DEFAULT_CURRENCY,
  }

  return (
    <CurrencyContext.Provider value={value}>
      {children}
    </CurrencyContext.Provider>
  )
}

export function useCurrency() {
  const context = useContext(CurrencyContext)

  if (!context) {
    throw new Error(
      'useCurrency must be used within a CurrencyProvider'
    )
  }

  return context
}

export default CurrencyContext