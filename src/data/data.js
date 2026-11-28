export const navCounts = { inbox: 18, replies: 12, calendar: 3, followUps: 7, unread: 48 }

export const emails = [
  { id: 1, folder: 'inbox', starred: false, from: 'Elena Rostova', role: 'Lead Systems Architect, CloudOps', time: '14m ago', minutes: 14, category: 'Urgent', read: false, match: 99.2,
    subject: 'Production cluster memory spike: signoff required for failover',
    body: 'Memory utilization on US-East-2 worker nodes hit 94%. We need engineering authorization to fail over to node pool B before the 14:00 UTC cutoff.',
    reason: 'Server outage risk + C-level escalation keywords detected.' },
  { id: 2, folder: 'inbox', starred: false, from: 'Sarah Lin', role: 'VP Design, Linear Dynamics', time: '42m ago', minutes: 42, category: 'Work / Projects', read: false, match: 97.8,
    subject: 'Re: Q3 Product Roadmap Alignment & Design Tokens',
    body: 'We reviewed the final token handoffs and verified the blur compositor. Can engineering confirm the staging branch lands before Thursday\'s freeze?',
    reason: 'Design roadmap alignment thread with an active sprint deliverable.' },
  { id: 3, folder: 'inbox', starred: false, from: 'AWS Billing', role: 'Amazon Web Services', time: '1h ago', minutes: 60, category: 'Finance', read: false, match: 99.5,
    subject: 'Enterprise Cloud Invoice #INV-2025-0988 ready for review',
    body: 'Your monthly billing statement for the period ending Sep 30 is available. Total amount: $14,820.40 due in 15 days.',
    reason: 'Vendor invoice detected: payment due date and monetary figure extracted.' },
  { id: 4, folder: 'inbox', starred: false, from: 'TLDR Tech', role: 'Daily Editorial Digest', time: '3h ago', minutes: 180, category: 'Newsletters', read: true, match: 94.1,
    subject: 'AI agents take over browser automation + Anthropic Sonnet 3.7 updates',
    body: 'Multi-agent orchestration architectures, open-source weights release, and hardware benchmarks comparing new inference accelerators.',
    reason: 'Regular broadcast sender with digest format and unsubscribe header.' },
  { id: 5, folder: 'inbox', starred: false, from: 'Marcus Reed', role: 'Growthreach.io', time: '5h ago', minutes: 300, category: 'Spam', read: true, match: 98.7,
    subject: 'Quick question regarding your offshore BPO scaling needs?',
    body: 'We provide offshore cold-calling reps starting at $8/hour with guaranteed weekly demos booked into your calendar.',
    reason: 'Unsolicited cold pitch, low domain reputation, no prior conversation.' },
  { id: 6, folder: 'inbox', starred: false, from: 'Marcus Vance', role: 'Engineering, Glacier Labs', time: '6h ago', minutes: 360, category: 'Work / Projects', read: false, match: 96.3,
    subject: 'Architecture review tomorrow afternoon?',
    body: 'Can we connect tomorrow afternoon for 45 minutes to finalize our distributed ingestion schemas before sprint kickoff?',
    reason: 'Meeting request detected: the proposed time conflicts with an existing event.' },
  { id: 7, folder: 'inbox', starred: false, from: 'Stripe', role: 'Payments', time: '8h ago', minutes: 480, category: 'Finance', read: true, match: 97.1,
    subject: 'Payment failed for subscription renewal (Vector Labs)',
    body: 'We could not charge the card ending in 4417 for the monthly renewal. We will retry in 3 days. Update your payment method to avoid interruption.',
    reason: 'Payment failure payload matches your Stripe webhook rule.' },
]
export const categories = ['All', 'Urgent', 'Work / Projects', 'Finance', 'Newsletters', 'Spam']

export const drafts = {
  Concise: 'Hi Sarah,\n\nYes, all token handoffs are ready and verified. Engineering will ship and merge the Ice-Glass theme to staging tomorrow at 2 PM, well ahead of Thursday\'s sprint freeze.\n\nNo blockers observed.\n\nBest,\nAlex',
  Formal: 'Hello Sarah,\n\nThank you for circulating the tokens spec. Engineering has audited the repo and confirms the Ice-Glass branch will deploy to staging Wednesday afternoon. This comfortably precedes Thursday\'s sprint freeze. We will notify you immediately once live.\n\nKind regards,\nAlex',
  'Action-Driven': 'Sarah, confirmed for staging deployment by Wed 2 PM. Sprint freeze deadline is fully secured. I will share the verification URL as soon as the build finishes.\n\nAlex',
}

export const meetings = [
  { id: 1, who: 'Marcus Vance', title: 'Architecture Review', ask: 'Can we connect tomorrow afternoon for 45 mins to finalize our distributed ingestion schemas?',
    requested: 'Tomorrow, 2:30 – 3:15 PM', conflict: 'Overlaps with Design System Sync (2:00 – 3:00 PM) on your primary calendar.',
    options: ['Tomorrow, 3:30 – 4:15 PM', 'Thursday, 10:00 – 10:45 AM'] },
]
// Day markers as offsets from today (0 = today, 1 = tomorrow), so the sample data stays current.
export const dayMarkers = { 0: 'busy', 1: 'conflict', 3: 'busy' }
export const schedule = [
  { time: '2:00 – 3:00 PM', title: 'Design System Sync', state: 'Confirmed' },
  { time: '2:30 – 3:15 PM', title: 'Requested: Marcus Vance', state: 'Conflict' },
  { time: '5:00 – 5:30 PM', title: 'Weekly Executive Wrap', state: 'Confirmed' },
]

export const followUps = [
  { id: 1, who: 'Elena Rostova', role: 'Lead Systems Architect', subject: 'Critical: Database Migration Signoff needed', wait: '4d waiting', impact: 'High', status: 'Overdue',
    quote: 'We are blocked on stage 2 staging cluster migration until we receive formal signoff from security.', ai: 'No reply in 96 hours. Risk of release delay. Send an expedited nudge with the staging checklist.' },
  { id: 2, who: 'David K.', role: 'VP Product Design', subject: 'Feedback on Glacier Mail AI Specs', wait: '2d overdue', impact: 'Medium', status: 'Waiting',
    quote: 'Hi David, just checking in to see if you had a moment to review the AI spec sheet?', ai: 'Recipient usually replies around 3:30 PM EST.' },
  { id: 3, who: 'Legal Operations', role: 'Automated expiry alert', subject: 'Vendor Agreement Renewals (AWS & Supabase)', wait: 'Due in 3d', impact: 'Medium', status: 'Waiting',
    quote: 'Auto-renewal triggers on Nov 15th unless notice of adjustment is filed.', ai: 'Procurement has uploaded revisions to the repository vault.' },
]

export const digest = {
  stats: [['142', 'Received'], ['128', 'Triaged'], ['18', 'Sent'], ['4.2h', 'Focus saved']],
  highlights: [
    ['Closed Q3 budget signoff with Finance', 'Confirmed by VP Miller at 3:14 PM. All allocations verified against annual runway.'],
    ['2 urgent client emails forwarded to Tier-2', 'SLA preserved. Response within 18m via automatic escalation rules.'],
    ['Rescheduled 1 overlapping architecture review', 'Moved to Thursday 10:00 AM after a conflict with Board prep.'],
  ],
  directives: ['Approve cloud infra scale ($1,400/mo)', 'Approve Datadog vendor onboarding', 'Review contract draft in Follow-ups'],
}
