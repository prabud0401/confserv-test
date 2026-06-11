# Comprehensive Audit: Event Portal Communication & Link Lifecycle

**Date:** 2026-06-11
**Project:** ConfServ (Hotel Bardo Pilot)
**Focus:** Multi-Channel Communication, Link Security, Date Enforcement, and Edge Cases.

## 1. Executive Summary
This audit synthesizes the requirements from the SRS, recent client meetings (up to June 10th), and engineering discussions. The transition from an email-reliant workflow to a centralized **"Event Portal"** introduces significant complexity in tracking, security, and state management. The core objectives are to build a unified communication thread, enforce strict portal link expirations with a clean recovery path, and accurately reflect negotiated Delphi cutoff dates.

## 2. Communication Hub Audit

The system proposes combining Transactional Emails, In-Portal Compose, Email Webhooks, Live Chat, Support Tickets, and SMS into a single chronological thread.

### 2.1 Channel Edge Cases & Failure Modes
*   **EC-COM-01 (The Bypass):** The customer ignores the portal link and directly emails the CSM's personal Outlook address. 
    *   *Mitigation:* Strict policy enforcement. CSMs must reply via the portal UI to drag the conversation back into the tracked thread.
*   **EC-COM-02 (The Forward / Unrecognized Source):** The primary contact forwards the portal link to a sub-coordinator. The sub-coordinator replies to a system email (`replies@confserv.ai`).
    *   *Mitigation:* The webhook must match against the `session_token` in the subject line/headers rather than strictly enforcing a sender-email match, as the sender may not exist in Delphi.
*   **EC-COM-03 (Signature & Attachment Bloat):** Email webhook captures repetitive Outlook signatures, social media icons, and disclaimers.
    *   *Mitigation:* Implement rigorous text-parsing libraries (e.g., `mailparser`) to strip standard signature blocks and inline images, saving only semantic text and explicit attachments to `confserv_chat_log`.
*   **EC-COM-04 (Multi-Hotel Collisions):** (Future-proofing) If the pilot expands, `replies@confserv.ai` must accurately route messages.
    *   *Mitigation:* Every outbound email must contain a unique thread ID or the `job_id` embedded invisibly in the headers or body.
*   **EC-COM-05 (AI Hallucination Liability):** Live chat AI promises an unavailable F&B item.
    *   *Mitigation:* AI must be strictly scoped to FAQ and Document routing. Any negotiation must force escalation to human CS staff via a ticket.

## 3. Link Lifecycle & Recovery Audit

Booking links (Session Tokens) will now expire to prevent stranded access and improve security compliance.

### 3.1 Expiration Rules & Edge Cases
*   **EC-LNK-01 (Deadline Collision):** A link expires exactly 1 day before the `event_cutoff_date`. The customer lands on the "Expired" page and cannot submit their menu selections in time.
    *   *Mitigation:* The "Request Access" button must trigger a high-priority "Urgent" alert to the CSM if requested within 48 hours of a cutoff date.
*   **EC-LNK-02 (CSM Out-of-Office):** The customer requests link reactivation via the portal, but the assigned CSM is on vacation.
    *   *Mitigation:* "Request Access" tickets must appear in a global/team queue, not just the individual CSM's inbox.
*   **EC-LNK-03 (Auto-Refresh Abuse):** If we implement an auto-refresh via OTP, a malicious actor who compromised the email inbox could indefinitely extend access.
    *   *Mitigation:* OTP auto-refresh should only be allowed once. Subsequent extensions require manual CSM approval.
*   **EC-LNK-04 (Post-Event Access):** Customer tries to access the portal after the event concludes to download final documents or invoices.
    *   *Mitigation:* Define a strict "Archive" state. The portal becomes read-only 24 hours after the `departure_date`.

## 4. Date Enforcement & The "7-Day Rule" Audit

As per the June 10th meeting, bookings within 7 days of arrival are strictly managed in Delphi.

### 4.1 State & Rule Edge Cases
*   **EC-DAT-01 (The 7-Day Boundary Crossing):** An event is 8 days out. The CSM initiates the portal. The customer opens the email 2 days later (now 6 days out).
    *   *Mitigation:* The portal must evaluate the 7-day rule on page load, not just at initiation. If loaded within the 7-day window, show a "This event is now in final preparation. Please contact your CSM directly" lockout page.
*   **EC-DAT-02 (Delphi Sync Conflicts):** Customer edits `guaranteed_attendance` in the portal. Simultaneously, the CSM edits it directly in Delphi.
    *   *Mitigation:* The portal must enforce optimistic locking. If the Delphi `LastModifiedDate` is newer than the portal's last sync, warn the user and refresh the data before allowing submission.
*   **EC-DAT-03 (Missing Guarantee Dates):** The `final_guarantee_date` is heavily negotiated and might be blank in Delphi initially.
    *   *Mitigation:* If blank, the portal cannot block final submission. It should fall back to standard hotel policy (e.g., 72 hours prior) visually, but remain technically unblocked until the CSM populates Delphi.

## 5. Architectural Recommendations & Data Model Impacts

Based on this audit, the following database and architectural components are required:

1.  **Unified Thread Table:** `confserv_communication_log`
    *   Fields: `id`, `job_id`, `channel` (email, chat, ticket, sms), `direction` (inbound, outbound), `sender_email`, `body_text`, `attachments_json`, `created_at`.
2.  **Ticketing System:** `confserv_support_ticket`
    *   Fields: `id`, `job_id`, `type` (link_recovery, billing, general), `status` (open, resolved), `priority`, `created_at`.
3.  **Link Expiry Logic:** Update `confserv_booking_job`
    *   Add: `token_expires_at` (DATETIME).
4.  **Webhook Infrastructure:** Azure Logic App to parse `replies@confserv.ai` and POST to `/api/webhooks/inbound-email`.

## 6. Implementation Phasing Strategy

1.  **Phase 1 (Immediate): Guardrails & Base Fields**
    *   Implement Delphi `Final Guarantee Date` pull.
    *   Implement the "Group by Service Manager" list view.
    *   Implement the 7-Day Rule lockout logic.
2.  **Phase 2: Link Security & Recovery**
    *   Add expiration dates to tokens.
    *   Build "Access Expired" page and Support Ticket DB schema.
3.  **Phase 3: The Communication Hub**
    *   Build the `confserv_communication_log` backend.
    *   Wire the Azure Logic App inbound webhook.
    *   Build the UI chronological thread panel.