import { useState, useEffect, useCallback } from 'react'
import { getMe } from '../lib/api'

/**
 * Custom hook for managing authentication state.
 * Reads/writes token and brand to localStorage.
 */
export function useAuth() {
    const [brand, setBrand] = useState(() => {
        try {
            const stored = localStorage.getItem('botkart_brand')
            return stored ? JSON.parse(stored) : null
        } catch {
            return null
        }
    })
    const [loading, setLoading] = useState(false)

    const setAuth = useCallback((token, brandData) => {
        localStorage.setItem('botkart_token', token)
        localStorage.setItem('botkart_brand', JSON.stringify(brandData))
        setBrand(brandData)
    }, [])

    const logout = useCallback(() => {
        localStorage.removeItem('botkart_token')
        localStorage.removeItem('botkart_brand')
        setBrand(null)
        window.location.href = '/login'
    }, [])

    /**
     * Refresh brand data from the server.
     */
    const refreshBrand = useCallback(async () => {
        const token = localStorage.getItem('botkart_token')
        if (!token) return
        setLoading(true)
        try {
            const data = await getMe()
            setBrand(data)
            localStorage.setItem('botkart_brand', JSON.stringify(data))
        } catch (err) {
            console.error('Failed to refresh brand:', err)
        } finally {
            setLoading(false)
        }
    }, [])

    return { brand, loading, setAuth, logout, refreshBrand }
}
