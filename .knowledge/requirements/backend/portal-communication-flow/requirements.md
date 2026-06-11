# Task: Event Portal Communication Flow, Channels, and Link Expiration Recovery

> **Related Document:** [Comprehensive Audit & Edge Cases](AUDIT_Communication_Lifecycle.md) (Created 2026-06-11)

## Context
From the 2026-06-08 Client Sync meeting (Hotel Bardo) and subsequent engineering alignments, we identified a critical need to standardize the back-and-forth communication model between Highgate Conference Services (CS) staff and event planners. Planners frequently bypass the portal using standard emails, personal CSM text lines, or run into security blocks like expired session links. 

To address these friction points, the platform will implement a multi-channel communication engine combining native portal panels, real-time messaging, asynchronous tracking, SMS routing, and automated link recovery.

---

## 1. Problem Statement
* **Disjointed Channels:** Communication is scattered across personal CSM cell phones (SMS), direct emails (Outlook/Gmail), and portal edits. There is no single source of truth for negotiations.
* **Email Thread Leakage:** Customers reply directly to automated transaction emails (e.g., invites/reminders) sent by the system, which bounce or sit unread in generic system mailboxes.
* **Access Stranding (Expired Links):** Secure portal tokens expire for security and compliance. When they expire, customers are blocked without a clear way to request fresh access.
* **Lack of Direct Messaging:** Staff cannot easily contextually write back to customers within the portal during review stages without switching back to external email clients.

---

## 2. Channel Solutions & Implementation Options

We propose 6 coexisting communication methods to unify this flow:

### Method A: Transactional Email & Reminders (System-Generated)
* **Description:** Standard system-triggered outbound messages (`email_initiate_client`, `email_portal_reminder_cutoff`, `email_portal_reminder_guarantee`).
* **Implementation:** Triggered manually by staff clicks (initiation) or cron schedules (reminders 7 days before F&B cutoff and 1 day before guarantee).

### Method B: In-Portal Direct Compose (Staff-to-Customer)
* **Description:** Custom email drafts composed by CSMs inside the portal dashboard (e.g., explaining why changes are requested in Hook 3).
* **Implementation:** Admin RichText panel which packages custom text inside the system email template wrapper.

### Method C: Traditional Email Webhook Capture (Inbound replies)
* **Description:** Intercepting replies to system-generated emails and logging them under the booking's history.
* **Implementation:** Azure Logic App email parser. It monitors `replies@confserv.ai`, extracts the `In-Reply-To` headers or subject line token, and logs the body in the portal database.

### Method D: AI Assistant & Live Chat Widget (In-Portal UI)
* **Description:** Real-time messaging widget in the bottom corner of the Client Portal.
* **Implementation:** AI Bot (Oscar) handles FAQ queries via Menu/Policy Vector DB. Escalates to human Live Chat via WebSockets if unresolved.

### Method E: Support Ticket Panel (Asynchronous structured issues)
* **Description:** A dedicated "Support" panel in the portal where customers file tickets for billing disputes, custom requests, or system issues.
* **Implementation:** Tabbed UI writing to `confserv_support_ticket` table with status tracking (`Open` -> `In Progress` -> `Resolved`).

### Method F: SMS Text Forwarding & Virtual Lines
* **Description:** Direct texting from customers to a virtual SMS number mapped to their CSM.
* **Implementation:** Twilio virtual number logs messages to the database and forwards them to the CSM's mobile phone; replies are routed back.

---

## 3. Gaps & Worst-Case Scenarios

Each method introduces distinct operational and technical risks. The system must account for these failure states:

### Method A (Transactional Emails)
* **Worst-Case:** Emails land in the customer's spam/junk folder, causing them to miss F&B cutoff dates and lock them out of planning.
* **Gap:** Lack of confirmation. System knows SMTP delivered the email, but does not know if the customer actually opened it.

### Method B (In-Portal Direct Compose)
* **Worst-Case:** Staff enters incorrect customized policies or manual pricing overrides that contradict the signed contract, creating legal exposure.
* **Gap:** Lack of revision history. Custom messages need message versioning in `confserv_event_item_changelog`.

### Method C (Traditional Email Webhook Capture)
* **Worst-Case:** A customer replies to an invite thread from a different email address (e.g., forwarding to their coordinator who replies). Since the email address does not match the Delphi contact, the webhook rejects it or logs it under a security flag, losing the message.
* **Gap:** Signature and image stripping. Parsing must separate actual conversation text from Outlook signature logos and attachments.

### Method D (AI & Live Chat Panel)
* **Worst-Case:** AI hallucination (e.g., bot promises a custom F&B discount not allowed in the catalog).
* **Gap:** Missing notifications. Staff does not have the admin portal open, missing live chat requests from active users.

### Method E (Support Ticket Panel)
* **Worst-Case:** Customer enters critical, time-sensitive layout changes in a support ticket instead of editing the workspace. CSM doesn't check the support queue for 24 hours, missing setup deadlines.
* **Gap:** Separating ticket workflows from BEO item approvals.

### Method F (SMS Text Forwarding & Virtual Lines)
* **Worst-Case:** SMS loop. An automated out-of-office message on the CSM's phone triggers an automated text loop with the Twilio number, exhausting API credits.
* **Gap:** Missing voice capabilities. Clients calling the texting number will receive a busy signal unless SIP trunk voice-forwarding is configured.

---

## 4. Expired Link Recovery Paths

To resolve link expiration blocks, the "Access Expired" landing page must support these recovery options:

1. **Option A: Self-Service Link Request (EASY TO TRACK)**
   * *Flow:* Customer clicks "Request Link Refresh" -> System verifies booking is Definite/Eligible -> Auto-sends new invite email.
2. **Option B: OTP Passcode Fallback (EASY TO TRACK)**
   * *Flow:* Customer confirms their email address -> System sends a 6-digit passcode -> Customer enters code on screen to extend the current session token immediately.
3. **Option C: Webhook Auto-Refresh (HARD TO TRACK)**
   * *Flow:* Customer replies to the expired invite email saying "link expired" -> Webhook parses email, detects token is expired, and auto-replies with the refreshed invitation.
4. **Option D: CSM Manual Re-Initiation (EASY TO TRACK)**
   * *Flow:* The page displays the CSM direct contact card -> Customer calls/emails CSM -> CSM clicks "Re-initiate" on dashboard.

---

## 5. Tracking Complexity Matrix

| Channel | Tracking Ease | Complexity Reason | Mitigation Strategy |
| :--- | :--- | :--- | :--- |
| **System-Gen Emails** | 🟢 **Easy** | Managed directly via SMTP logging. | Write SMTP response codes to `confserv_booking_email`. |
| **In-Portal Compose** | 🟢 **Easy** | Saved natively in database schemas before routing. | Enforce database audit logging on all outbound messages. |
| **AI / Live Chat** | 🟢 **Easy** | Natively stored via WebSocket triggers. | Auto-archive chat sessions to `confserv_chat_log` on close. |
| **Support Ticket** | 🟢 **Easy** | Native relational database tables. | Enforce dropdown categories and mandatory fields. |
| **Email Webhook** | 🔴 **Hard** | Requires parsing email body text and stripping signatures/attachments. | Use regex pattern matching on thread subject tokens. |
| **SMS Routing** | 🔴 **Hard** | Relies on Twilio API webhooks and mobile device forwarding. | Implement strict message loops guards and length limits. |

---

## 6. Landscape Flowchart (Mermaid)

```mermaid
flowchart TD
    %% Styling Classes
    classDef customer fill:#e8f4fc,stroke:#4A90D9,stroke-width:2px;
    classDef staff fill:#fce4e4,stroke:#D0021B,stroke-width:2px;
    classDef system fill:#e3fce8,stroke:#2e7d32,stroke-width:2px;
    classDef db fill:#f3e5f5,stroke:#fbc02d,stroke-width:2px,shape:cylinder;

    subgraph Customer_Layer["Customer (Event Planner) Interface"]
        C_Email["Replies to System Email\n(replies@confserv.ai)"]:::customer
        C_Portal_Chat["In-Portal Chat Widget"]:::customer
        C_Portal_Ticket["In-Portal Support Ticket"]:::customer
        C_SMS["Sends SMS to\nVirtual Number"]:::customer
    end

    subgraph Core_Architecture_Layer["Intelligent Communication Routing Hub"]
        %% Email Flow
        S_Webhook["Azure Logic App\n(Inbound Webhook)"]:::system
        S_Parser["Email Parser\n(Strip Signatures, Match Token)"]:::system
        
        %% Chat Flow
        S_Socket["WebSocket Gateway"]:::system
        
        %% Ticket Flow
        S_API["REST API\n(Submit Endpoint)"]:::system
        
        %% SMS Flow
        S_Twilio["Twilio SMS Gateway"]:::system

        %% Central Database
        DB_Log[("confserv_communication_log\n(Unified Thread)")]:::db
        DB_Ticket[("confserv_support_ticket")]:::db
    end

    subgraph Staff_Layer["CS Staff Admin Workspace"]
        ST_Thread["Unified Communication\nThread UI"]:::staff
        ST_Alerts["In-App Notifications\n& Email Alerts"]:::staff
        ST_Compose["Staff Compose Panel\n(Reply to Thread)"]:::staff
    end

    %% Wiring Inbound Flows
    C_Email --> S_Webhook
    S_Webhook --> S_Parser
    S_Parser -->|Insert Record| DB_Log

    C_Portal_Chat <-->|Real-time| S_Socket
    S_Socket -->|Archive on Close| DB_Log

    C_Portal_Ticket --> S_API
    S_API -->|Insert Record| DB_Ticket
    S_API -->|Link Reference| DB_Log

    C_SMS --> S_Twilio
    S_Twilio -->|Insert Record| DB_Log

    %% Wiring Database to UI
    DB_Log -->|Aggregate View| ST_Thread
    DB_Ticket -->|Ticket Queue| ST_Thread
    DB_Log -->|Trigger| ST_Alerts
    DB_Ticket -->|Trigger| ST_Alerts

    %% Wiring Outbound Flows
    ST_Compose -->|Reply via Email| S_Webhook_Out["Azure Logic App\n(Outbound SMTP)"]:::system
    S_Webhook_Out --> C_Email

    ST_Compose -->|Reply via Chat| S_Socket
    ST_Compose -->|Reply via SMS| S_Twilio
```

---

## 7. Action Plan

1. **Phase 1: DB Schema Setup**
   * Create database tables for support tickets (`confserv_support_ticket`), chat session history (`confserv_chat_log`), and SMS logs (`confserv_portal_sms`).
2. **Phase 2: Inbound Webhook Integration**
   * Configure Azure Logic App triggers to handle incoming emails to `replies@confserv.ai` and forward payloads to the backend API.
3. **Phase 3: Live Chat & AI Assistant Build**
   * Wire WebSockets for real-time customer-staff chat. Connect the Vector DB menu matching model to the portal assistant window.
4. **Phase 4: UI/UX Expired Link & Recovery Views**
   * Implement the "Access Expired" landing page with recovery triggers (OTP input form, CSM contact details).
5. **Phase 5: Staff Alerting Rules**
   * Establish in-app alerts and email dispatches to CSMs for newly submitted tickets and escalated chat queries.
