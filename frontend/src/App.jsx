import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import Layout from './components/Layout'
import Landing from './pages/Landing'
import Login from './pages/Login'
import Onboarding from './pages/Onboarding'
import Dashboard from './pages/Dashboard'
import Conversations from './pages/Conversations'
import Settings from './pages/Settings'
import Analytics from './pages/Analytics'
import Campaigns from './pages/Campaigns'
import Billing from './pages/Billing'
import FlowBuilder from './pages/FlowBuilder'

/**
 * Route guard — redirects to /login if no token found in localStorage.
 */
function ProtectedRoute({ children }) {
    const token = localStorage.getItem('botkart_token')
    if (!token) {
        return <Navigate to="/login" replace />
    }
    return children
}

/**
 * Home route — shows Landing if not logged in, Dashboard if logged in
 */
function HomeRoute() {
    const token = localStorage.getItem('botkart_token')
    if (!token) {
        return <Landing />
    }
    return <Navigate to="/dashboard" replace />
}

export default function App() {
    return (
        <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
            <Routes>
                {/* Home - Landing or Dashboard */}
                <Route path="/" element={<HomeRoute />} />

                {/* Public */}
                <Route path="/login" element={<Login />} />
                <Route path="/onboarding" element={<Onboarding />} />

                {/* Protected — wrapped in Layout */}
                <Route
                    path="/dashboard"
                    element={
                        <ProtectedRoute>
                            <Layout />
                        </ProtectedRoute>
                    }
                >
                    <Route index element={<Dashboard />} />
                    <Route path="conversations" element={<Conversations />} />
                    <Route path="analytics" element={<Analytics />} />
                    <Route path="campaigns" element={<Campaigns />} />
                    <Route path="flows" element={<FlowBuilder />} />
                    <Route path="settings" element={<Settings />} />
                    <Route path="billing" element={<Billing />} />
                </Route>

                {/* Fallback */}
                <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
        </BrowserRouter>
    )
}
