import {
    MessageSquare,
    HelpCircle,
    GitBranch,
    ShoppingBag,
    UserCheck,
    Webhook
} from 'lucide-react';

/**
 * The Node Registry defines the "Metadata" for each block in the Flow Builder.
 * This allows the UI to dynamically render property forms without hardcoding.
 */
export const NODE_REGISTRY = {
    start: {
        label: 'Flow Start',
        icon: Webhook,
        color: 'bg-emerald-500',
        fields: [
            { name: 'trigger', type: 'select', label: 'Trigger Event', options: ['New Message', 'Keyword Match'] },
            { name: 'keyword', type: 'text', label: 'Keyword (optional)', placeholder: 'e.g. hello' }
        ]
    },
    message: {
        label: 'Send Message',
        icon: MessageSquare,
        color: 'bg-orange-500',
        fields: [
            { name: 'content', type: 'textarea', label: 'Message Text', placeholder: 'Write your message here...' },
            { name: 'preview_url', type: 'boolean', label: 'Enable Link Preview' }
        ]
    },
    question: {
        label: 'Ask Question',
        icon: HelpCircle,
        color: 'bg-blue-500',
        fields: [
            { name: 'question', type: 'textarea', label: 'Question Text' },
            { name: 'variable', type: 'text', label: 'Save Answer To', placeholder: 'customer_name' },
            { name: 'validation', type: 'select', label: 'Validation Type', options: ['None', 'Email', 'Number', 'Date'] }
        ]
    },
    branch: {
        label: 'Condition',
        icon: GitBranch,
        color: 'bg-purple-500',
        fields: [
            { name: 'variable', type: 'text', label: 'Variable Name' },
            { name: 'operator', type: 'select', label: 'Operator', options: ['exists', 'equals', 'contains', 'greater_than'] },
            { name: 'value', type: 'text', label: 'Value to Compare' }
        ]
    },
    shopify: {
        label: 'Shopify Action',
        icon: ShoppingBag,
        color: 'bg-green-600',
        fields: [
            { name: 'action', type: 'select', label: 'Action', options: ['Get Order Status', 'Get Product Details', 'Check Stock'] },
            { name: 'order_id_var', type: 'text', label: 'Order ID Variable' }
        ]
    },
    handoff: {
        label: 'Human Handoff',
        icon: UserCheck,
        color: 'bg-red-500',
        fields: [
            { name: 'reason', type: 'text', label: 'Handoff Reason', placeholder: 'Complex Query' },
            { name: 'notify_agents', type: 'boolean', label: 'Notify all agents' }
        ]
    }
};
