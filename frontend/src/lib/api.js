import axios from 'axios'

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

const api = axios.create({
    baseURL: `${BASE_URL}/api/v1`,
    headers: { 'Content-Type': 'application/json' },
})

// Request interceptor — attach token
api.interceptors.request.use(config => {
    const token = localStorage.getItem('botkart_token')
    if (token) {
        config.headers.Authorization = `Bearer ${token}`
    }
    return config
})

// Response interceptor — handle 401
api.interceptors.response.use(
    response => response,
    error => {
        if (error.response?.status === 401) {
            console.error("🚨 401 Intercepted:", error.config?.url, error.response?.data)
            localStorage.removeItem('botkart_token')
            localStorage.removeItem('botkart_brand')
            // temporarily disable redirect to avoid clearing the console logs
            // window.location.href = '/login'
        }
        return Promise.reject(error)
    }
)

// Auth
export const login = (email, password) =>
    api.post('/auth/login', { email, password }).then(r => r.data)

export const register = (name, email, password, brand_name) =>
    api.post('/auth/register', { name, email, password, brand_name }).then(r => r.data)

export const getMe = () =>
    api.get('/auth/me').then(r => r.data)

// Brand settings
export const updateBrand = (data) =>
    api.patch('/brands/me', data).then(r => r.data)

export const saveWhatsApp = (data) =>
    api.post('/brands/whatsapp', data).then(r => r.data)

export const saveShopify = (data) =>
    api.post('/brands/shopify', data).then(r => r.data)

export const syncCatalogue = () =>
    api.post('/brands/sync-catalogue').then(r => r.data)

// FAQs
export const getFaqs = () =>
    api.get('/brands/faqs').then(r => r.data)

export const addFaq = (question, answer) =>
    api.post('/brands/faqs', { question, answer }).then(r => r.data)

export const updateFaq = (id, question, answer) =>
    api.put(`/brands/faqs/${id}`, { question, answer }).then(r => r.data)

export const deleteFaq = (id) =>
    api.delete(`/brands/faqs/${id}`).then(r => r.data)

// Conversations
export const getConversations = (status = 'all') =>
    api.get('/conversations', { params: { status } }).then(r => r.data)

export const getMessages = (convId) =>
    api.get(`/conversations/${convId}/messages`).then(r => r.data)

export const resolveConversation = (id) =>
    api.post(`/conversations/${id}/resolve`).then(r => r.data)

export const takeoverConversation = (id) =>
    api.post(`/conversations/${id}/takeover`).then(r => r.data)

export const replyToConversation = (id, message) =>
    api.post(`/conversations/${id}/reply`, { message }).then(r => r.data)

// Analytics
export const getAnalytics = () =>
    api.get('/analytics/summary').then(r => r.data)

// Billing
export const getBillingStatus = () =>
    api.get('/billing/status').then(r => r.data)

export const getPlans = () =>
    api.get('/billing/plans').then(r => r.data)

export const createSubscription = (plan) =>
    api.post('/billing/subscribe', { plan }).then(r => r.data)

export const cancelBillingSubscription = () =>
    api.post('/billing/cancel').then(r => r.data)

// Web chat (public)
export const sendChat = (message, sessionId, brandId) => {
    const publicApi = axios.create({ baseURL: `${BASE_URL}/api/v1` })
    return publicApi
        .post('/chat', { message, session_id: sessionId, brand_id: brandId })
        .then(r => r.data)
}

// Campaigns
export const getCampaigns = () =>
    api.get('/campaigns').then(r => r.data)

export const createCampaign = (payload) =>
    api.post('/campaigns', payload).then(r => r.data)

export const getCampaign = (id) =>
    api.get(`/campaigns/${id}`).then(r => r.data)

export const updateCampaign = (id, payload) =>
    api.patch(`/campaigns/${id}`, payload).then(r => r.data)

export const sendCampaign = (id) =>
    api.post(`/campaigns/${id}/send`).then(r => r.data)

// Flows
export const getFlows = () =>
    api.get('/flows').then(r => r.data)

export const getFlow = (id) =>
    api.get(`/flows/${id}`).then(r => r.data)

export const saveFlow = (data) =>
    api.post('/flows', data).then(r => r.data)

export const deleteFlow = (id) =>
    api.delete(`/flows/${id}`).then(r => r.data)

export default api
