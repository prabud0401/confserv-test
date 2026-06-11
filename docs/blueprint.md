# **App Name**: ConfServ Elite

## Core Features:

- Identity Verification Gate: Secure access via email-link or a 6-digit OTP verification card with glassmorphic design and error feedback.
- Intelligent Deadline Monitor: Dashboard view featuring dynamic status banners and animated countdowns for critical F&B cutoff dates using Amber and Red alerts.
- Multi-Step Planning Workspace: Integrated stepper interface for navigating Food, Beverage, Setup, AV, and Notes catalogs with real-time budget synchronization and a pulsing Green auto-save dot indicator.
- AI Agenda Extraction Tool: Upload PDF agendas and let the AI tool identify, extract, and suggest matching catalog items with reasoning-based accuracy, displaying a three-panel overlay (Source PDF | Extracted Data | Mapped Catalog) with loading state steps (10%, 25%, 70%, 100%).
- Unified Communication Sidepanel: Consolidated collapsible hub featuring real-time live chat, a ticketing system, and the AI-powered tool 'Oscar' help bot for instant policy Q&A.
- Coordinator Review Dashboard: Administrative interface for CSM staff to manage booking queues, filter by ownership, and initiate portal invites.
- Changelog Diff Engine: High-fidelity side-by-side comparison workspace for staff, showing green additions and red deletions against original contracts.
- Firestore Mock Data Seeding: Seeding the database with exact schemas for bookingContext, eventSchedule, menuCatalog, activeWorkspace, changelogDiff, supportTickets, chatSession, and smsLogs.

## Style Guidelines:

- High-end Dark Scheme: Background is a deep Indigo-Slate (#0F0E16). Primary brand color is a sophisticated Royal Indigo (#7C71FF).
- Accent and Status: Electric Blue (#4686FA) for secondary actions; Amber and Red for critical deadline warnings.
- Pairing 'Inter' for UI/body text with 'Source Code Pro' specifically for technical change logs and data diffs.
- Modular split-screen and glassmorphic drawer layouts using backdrop-filter (blur: 12px) for high-fidelity staff reviews.
- Micro-animations including hover-scaling for action cards, pulsing green auto-save dots, and circular progress states for AI processing.
- Sleek, lightweight outline icons paired with badge notifications for unread messages and unassigned staff tickets.