// Modern UI Components & Utilities for BotKart

/**
 * Color Scheme
 */
export const colors = {
  brand: {
    from: '#5580ff',
    to: '#ff8c42',
  },
  gradients: {
    blue: 'from-blue-500 to-cyan-500',
    purple: 'from-purple-500 to-pink-500',
    orange: 'from-orange-500 to-red-500',
    green: 'from-green-500 to-emerald-500',
  },
  status: {
    success: '#10b981',
    warning: '#f59e0b',
    danger: '#ef4444',
    info: '#3b82f6',
  },
}

/**
 * Common Component Styles
 */
export const styles = {
  card: 'bg-white rounded-2xl border border-surface-200 shadow-card hover:shadow-lg transition-all duration-300',
  cardElevated: 'bg-white rounded-2xl border border-surface-100 shadow-xl',
  glassPanel: 'bg-white/90 backdrop-blur-xl border border-surface-200 shadow-lg rounded-2xl',
  
  button: {
    primary: 'inline-flex items-center justify-center gap-2 px-5 py-3 bg-gradient-brand text-white text-sm font-semibold rounded-xl shadow-lg hover:shadow-xl focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-offset-2 transition-all duration-300 disabled:opacity-50 transform hover:scale-105 active:scale-95',
    secondary: 'inline-flex items-center justify-center gap-2 px-5 py-3 bg-white text-gray-900 text-sm font-semibold rounded-xl border border-surface-300 shadow-md hover:shadow-lg hover:border-surface-400 transition-all duration-300 transform hover:scale-105 active:scale-95',
    tertiary: 'inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-transparent text-gray-600 text-sm font-medium rounded-lg hover:bg-surface-100 transition-all duration-200',
    danger: 'inline-flex items-center justify-center gap-2 px-5 py-3 bg-red-50 text-red-600 text-sm font-semibold rounded-xl border border-red-200 hover:bg-red-100 transition-all duration-300 transform hover:scale-105 active:scale-95',
  },

  badge: {
    primary: 'inline-flex items-center px-3 py-1.5 rounded-full text-xs font-bold bg-brand-100 text-brand-700 border border-brand-200',
    success: 'inline-flex items-center px-3 py-1.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-700 border border-emerald-200',
    warning: 'inline-flex items-center px-3 py-1.5 rounded-full text-xs font-bold bg-amber-100 text-amber-700 border border-amber-200',
    danger: 'inline-flex items-center px-3 py-1.5 rounded-full text-xs font-bold bg-red-100 text-red-700 border border-red-200',
    info: 'inline-flex items-center px-3 py-1.5 rounded-full text-xs font-bold bg-blue-100 text-blue-700 border border-blue-200',
  },

  input: 'block w-full px-4 py-3 bg-white border border-surface-300 rounded-xl text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-brand-500/30 focus:border-brand-500 transition-all duration-200 placeholder-surface-500 hover:border-surface-400 shadow-sm',

  emptyState: 'flex flex-col items-center justify-center py-12 px-4',
}

/**
 * Stat Card Component Example
 */
export const StatCard = ({ icon: Icon, label, value, trend, gradient, onClick }) => (
  <div
    onClick={onClick}
    className={`stat-card-gradient bg-gradient-to-br p-6 text-white transform hover:scale-105 transition-all duration-300 cursor-pointer ${gradient}`}
  >
    <div className="flex items-start justify-between mb-4">
      <div>
        <p className="text-white/80 text-sm font-medium">{label}</p>
        <p className="text-3xl font-bold mt-1">{value}</p>
      </div>
      <div className="w-12 h-12 bg-white/20 rounded-lg flex items-center justify-center backdrop-blur">
        <Icon className="w-6 h-6 text-white" />
      </div>
    </div>
    <div className="flex items-center gap-2 text-white/90 text-sm">
      <span>{trend}</span>
    </div>
  </div>
)

/**
 * Animation Classes
 */
export const animations = {
  // Stagger animations for lists
  staggerItem: (index) => ({
    animation: `fadeUp 0.4s ease-out ${index * 50}ms both`,
  }),

  // Delay animations
  delayShort: 'animate-fade-in',
  delayMedium: 'animate-fade-in' + ' [animation-delay:100ms]',
  delayLong: 'animate-fade-in' + ' [animation-delay:200ms]',

  // Hover effects
  hoverScale: 'hover:scale-105 transition-transform duration-300',
  hoverShadow: 'hover:shadow-lg transition-shadow duration-300',
  activeScale: 'active:scale-95',
}

/**
 * Layout Utilities
 */
export const layout = {
  container: 'max-w-7xl mx-auto px-4 sm:px-6 lg:px-8',
  section: 'space-y-6 animate-fade-in',
  grid: {
    cols1: 'grid-cols-1',
    cols2: 'md:grid-cols-2',
    cols3: 'lg:grid-cols-3',
    cols4: 'lg:grid-cols-4',
  }
}

/**
 * Status Badge Mapper
 */
export const getStatusBadge = (status) => {
  const badgeConfig = {
    active: { color: 'badge-success', label: 'Active' },
    resolved: { color: 'badge-info', label: 'Resolved' },
    human_takeover: { color: 'badge-warning', label: 'Takeover' },
    pending: { color: 'badge-warning', label: 'Pending' },
    completed: { color: 'badge-success', label: 'Completed' },
    sending: { color: 'badge-info', label: 'Sending' },
    draft: { color: 'badge-info', label: 'Draft' },
    failed: { color: 'badge-danger', label: 'Failed' },
  }
  return badgeConfig[status] || { color: 'badge-info', label: status }
}

/**
 * Responsive Utilities
 */
export const responsive = {
  hidden: 'hidden',
  hiddenMobile: 'hidden md:block',
  hiddenDesktop: 'md:hidden',
  flexColumnMobile: 'flex flex-col md:flex-row',
}

/**
 * Text Utilities
 */
export const text = {
  sectionTitle: 'text-3xl md:text-4xl font-display font-bold text-gray-900 mb-2',
  sectionSubtitle: 'text-gray-600 text-lg max-w-2xl',
  heading: 'text-lg font-semibold text-gray-900',
  subheading: 'text-sm text-surface-600 mt-1',
}

/**
 * Shadow Utilities
 */
export const shadows = {
  sm: 'shadow-sm',
  md: 'shadow-md',
  lg: 'shadow-lg',
  xl: 'shadow-xl',
  glow: 'shadow-glow',
  glowLg: 'shadow-glow-lg',
  card: 'shadow-card',
  cardHover: 'shadow-card-hover',
}

/**
 * Transition Utilities
 */
export const transitions = {
  fast: 'transition-all duration-200',
  medium: 'transition-all duration-300',
  slow: 'transition-all duration-500',
  bounce: 'transition-all duration-300 ease-out',
}

export default {
  colors,
  styles,
  animations,
  layout,
  getStatusBadge,
  responsive,
  text,
  shadows,
  transitions,
}
