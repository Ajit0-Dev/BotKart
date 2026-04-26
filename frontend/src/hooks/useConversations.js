import { useState, useEffect, useCallback, useRef } from 'react'
import { getConversations, getMessages } from '../lib/api'

/**
 * Custom hook for fetching conversations with polling and filtering.
 *
 * @param {string} initialStatus - Initial status filter.
 * @returns {object} conversations, loading, error, status, setStatus, refresh
 */
export function useConversations(initialStatus = 'all') {
    const [conversations, setConversations] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(null)
    const [status, setStatus] = useState(initialStatus)
    const intervalRef = useRef(null)

    const fetchConversations = useCallback(async () => {
        try {
            const data = await getConversations(status)
            setConversations(data)
            setError(null)
        } catch (err) {
            setError('Failed to load conversations.')
            console.error(err)
        } finally {
            setLoading(false)
        }
    }, [status])

    // Initial load and polling every 5 seconds
    useEffect(() => {
        setLoading(true)
        fetchConversations()
        intervalRef.current = setInterval(fetchConversations, 5000)
        return () => clearInterval(intervalRef.current)
    }, [fetchConversations])

    return { conversations, loading, error, status, setStatus, refresh: fetchConversations }
}

/**
 * Hook for fetching messages for a specific conversation with polling.
 *
 * @param {string|null} conversationId - The conversation UUID to fetch messages for.
 * @returns {object} messages, loading, error, refresh
 */
export function useMessages(conversationId) {
    const [messages, setMessages] = useState([])
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState(null)
    const intervalRef = useRef(null)

    const fetchMessages = useCallback(async () => {
        if (!conversationId) return
        try {
            const data = await getMessages(conversationId)
            setMessages(data)
            setError(null)
        } catch (err) {
            setError('Failed to load messages.')
            console.error(err)
        } finally {
            setLoading(false)
        }
    }, [conversationId])

    useEffect(() => {
        if (!conversationId) {
            setMessages([])
            return
        }
        setLoading(true)
        fetchMessages()
        intervalRef.current = setInterval(fetchMessages, 3000)
        return () => clearInterval(intervalRef.current)
    }, [fetchMessages, conversationId])

    return { messages, loading, error, refresh: fetchMessages }
}
