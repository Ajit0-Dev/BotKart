/**
 * Predefined workflow templates for BotKart Flow Builder 2.0.
 */
export const FLOW_TEMPLATES = [
    {
        id: 'abandoned-cart',
        name: 'Abandoned Cart Recovery',
        description: 'Recover lost sales by sending automatic reminders with a discount code.',
        icon: 'ShoppingBag',
        graph: {
            nodes: [
                { id: 'node-1', type: 'start', data: { label: 'Cart Abandoned', type: 'start', config: { trigger: 'Abandoned' } }, position: { x: 250, y: 0 } },
                { id: 'node-2', type: 'message', data: { label: 'Wait 1 Hour', type: 'message', config: { content: 'Hey! We noticed you left something in your cart. 🛒' } }, position: { x: 250, y: 150 } },
                { id: 'node-3', type: 'question', data: { label: 'Ask Interest', type: 'question', config: { question: 'Would you like a 10% discount to complete your order?', variable: 'wants_discount' } }, position: { x: 250, y: 300 } },
                { id: 'node-4', type: 'branch', data: { label: 'Check Choice', type: 'branch', config: { variable: 'wants_discount', operator: 'contains', value: 'yes' } }, position: { x: 250, y: 450 } },
                { id: 'node-5', type: 'message', data: { label: 'Send Coupon', type: 'message', config: { content: 'Great! Use code: SAVE10 at checkout. 🎟️' } }, position: { x: 100, y: 600 } },
                { id: 'node-6', type: 'message', data: { label: 'Friendly Close', type: 'message', config: { content: 'No problem! We are here if you change your mind. 👋' } }, position: { x: 400, y: 600 } }
            ],
            edges: [
                { id: 'e1-2', source: 'node-1', target: 'node-2', type: 'thread', animated: true },
                { id: 'e2-3', source: 'node-2', target: 'node-3', type: 'thread', animated: true },
                { id: 'e3-4', source: 'node-3', target: 'node-4', type: 'thread', animated: true },
                { id: 'e4-5', source: 'node-4', target: 'node-5', type: 'thread', animated: true, label: 'Yes' },
                { id: 'e4-6', source: 'node-4', target: 'node-6', type: 'thread', animated: true, label: 'No' },
            ]
        }
    },
    {
        id: 'welcome-flow',
        name: 'Welcome & Onboarding',
        description: 'Greet new users and explain your store features.',
        icon: 'UserCheck',
        graph: {
            nodes: [
                { id: 'w1', type: 'start', data: { label: 'New User', type: 'start', config: {} }, position: { x: 0, y: 0 } },
                { id: 'w2', type: 'message', data: { label: 'Welcome Msg', type: 'message', config: { content: 'Welcome to our store! 🌟' } }, position: { x: 0, y: 150 } }
            ],
            edges: [
                { id: 'ew1-2', source: 'w1', target: 'w2', type: 'thread', animated: true }
            ]
        }
    }
];
