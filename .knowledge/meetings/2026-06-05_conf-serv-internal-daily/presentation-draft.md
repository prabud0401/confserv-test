# Miro Journey Map Presentation Layout — ConfServ
**Target Meeting:** Adi Sync Presentation (Monday)  
**Goal:** A clean, high-level visual representation of the ConfServ user flows that can be presented in 1 minute or less, avoiding cursor motion sickness.  
**Interactive Design:** High-fidelity UI screenshots are hidden by default and toggle visible when their corresponding step is clicked.

---

## 🗺️ Miro Board Architecture (Single-Slide Layout)

The board is structured as a single slide divided into two parallel horizontal layers, mapped chronologically from left to right.

```mermaid
graph TD
    %% Define layers
    subgraph CS_Staff_Layer["Top Layer: CS Staff Journey (Hotel Bardo Staff)"]
        direction LR
        Sync["1. Delphi Booking Sync (daily)"] --> Initiate["2. Click 'Initiate' in CS Inbox"]
        Initiate --> Compose["3. Compose & Merge Email"]
        Review["4. Receive Submission Alert"] --> Workspace["5. Open Review Workspace"]
        Workspace --> Writeback["6. Approve & Delphi Writeback"]
    end

    subgraph Customer_Layer["Bottom Layer: Customer Journey (Event Contact)"]
        direction LR
        Receive["1. Open Email & Click Portal CTA"] --> OTP["2. OTP Security Gate (OTP/Welcome Modal)"]
        OTP --> ViewHeader["3. Portal Landing (Booking Context & Cutoffs)"]
        ViewHeader --> ViewSchedule["4. Review Contracted Schedule"]
        ViewSchedule --> EditWorkspace["5. Open Event Workspace (BEO Sections)"]
        EditWorkspace --> UploadAgenda["6. Enter Details / Upload Agenda (PDF/DOCX)"]
        UploadAgenda --> AIProgress["7. Run AI Extraction (Progress indicator)"]
        AIProgress --> AIReview["8. Three-Panel AI Mapping Review"]
        AIReview --> ApplyAI["9. Apply Matched Items to Workspace"]
        ApplyAI --> Submit["10. Click 'Submit' (Enforce Cutoff Rules)"]
        Submit --> Confirm["11. View Submission Confirmation Page (Read-Only)"]
    end

    %% Vertical Interactions
    Compose -- "1. Dispatch Email Trigger" --> Receive
    Submit -- "2. Submission Alert" --> Review
    Workspace -- "3. Change Request Cycle (Revised Status)" --> ViewHeader
    Writeback -- "4. Delphi Confirmed / Final Writeback" --> Confirm

    style CS_Staff_Layer fill:#fce4e4,stroke:#ff9999,stroke-width:2px;
    style Customer_Layer fill:#e8f4fc,stroke:#99ccff,stroke-width:2px;
```

---

## 🏛️ Layer Details & Steps

### 1. Top Layer: CS Staff Journey
This layer tracks actions taken by the hotel's Conference Services (CS) team.

| Step | Stage | Step Name | Step Description & Logic | Action Trigger / Next Step |
| :--- | :--- | :--- | :--- | :--- |
| **CS-1** | **Sync** | Delphi Booking Sync | Delphi bookings synced daily. Arrivals $\ge$ 7 days out are set to `PENDING` status in the CS inbox. | Auto-moves to CS Inbox queue. |
| **CS-2** | **Initiate** | Open Inbox & Initiate | CS staff reviews the pending booking in the dashboard and clicks **Initiate**. | Opens the email composition template modal. |
| **CS-3** | **Initiate** | Compose & Merge Email | System merges booking metadata (dates, property) and prepares a unique `{portal_url}` link using template `email_initiate_client`. | **Vertical Arrow 1:** Sends outbound email to Customer. |
| **CS-4** | **Review** | Receive Submission Alert | Upon customer submission, staff receives an in-app `confserv_notification` (type `portal_submission_received`) and alert email. | Prompts staff to open review screen. |
| **CS-5** | **Review** | Open Review Workspace | Staff reviews the changelog diff comparing customer modifications (AI + manual) against original Delphi contract values. | Option A: Approve.<br>Option B: **Vertical Arrow 3:** Request changes (loop to Customer landing). |
| **CS-6** | **Review** | Approve & Writeback | Staff approves changes. SF `nihrm__EventItem__c` updates via Salesforce API. Optimistic locking prevents duplicate writebacks. | **Vertical Arrow 4:** Marks job as `CONFIRMED` and triggers final customer confirmation email. |

---

### 2. Bottom Layer: Customer Journey
This layer tracks the actions of the Event Contact (hotel client) submitting their event details.

| Step | Stage | Step Name | Step Description & Logic | Action Trigger / Next Step |
| :--- | :--- | :--- | :--- | :--- |
| **CU-1** | **Receive Email** | Receive Outbound Email | Customer receives invitation email on phone/desktop. Clicks CTA portal link (`/client/{token}`). | Accesses portal landing page. |
| **CU-2** | **OTP** | OTP Security Gate | Token is verified. If enabled, customer inputs a 6-digit OTP code. Welcome modal appears on first visit. | Displays portal interface. |
| **CU-3** | **Fill/Upload** | Landing Header & Cutoffs | Portal header displays booking details. Banners alert customer to `event_cutoff_date` and `final_guarantee_date` deadlines. | Proceeds to review schedule. |
| **CU-4** | **Fill/Upload** | Review Contracted Schedule | Read-only table displays current contracted events, rooms, times, and expected attendance from Delphi. | Proceeds to workspace. |
| **CU-5** | **Fill/Upload** | Open Event Workspace | Workspace view splits into event tabs. Inside, items are ordered by BEO section (Food $\rightarrow$ Bev $\rightarrow$ Setup $\rightarrow$ AV $\rightarrow$ Notes). Only items marked `show_external=true` are visible. | Customer can edit details. |
| **CU-6** | **Fill/Upload** | Enter Details / Upload Agenda | Customer edits quantities, adds manual items, or uploads an agenda document (PDF, DOCX, XLSX, etc., max 10MB). | If uploading, triggers AI extraction. |
| **CU-7** | **Fill/Upload** | Run AI Extraction | The background GPT-4o-mini parser processes the file. Customer sees progress (PENDING $\rightarrow$ PARSING $\rightarrow$ EXTRACTING $\rightarrow$ MATCHING $\rightarrow$ COMPLETE). | Opens review screen when complete. |
| **CU-8** | **Fill/Upload** | Three-Panel AI Review | Customer reviews mapping via three panels: (1) Source file contents, (2) Match statuses (Matched/Review/N/A), and (3) Matched target items. | Customer maps and confirms choices. |
| **CU-9** | **Fill/Upload** | Apply AI Matches | Extracted items are committed to the workspace with `source=ai`. Duplicate items are skipped, and changelogs are created. | Returns to workspace. |
| **CU-10** | **Submit** | Submit Details | Customer clicks **Submit**. Cutoff rules check: Warns if past `event_cutoff_date` (requires late-submission confirmation), blocks if past `final_guarantee_date`. | **Vertical Arrow 2:** Sends submission trigger back to CS Staff (CS-4). |
| **CU-11** | **Submit** | Submission Confirmation | Customer sees a Thank-You screen. Portal interface goes into read-only mode. | Sends submission confirmation email. |

---

## 🔄 Interaction Links (Vertical Connectors)

These connections link the two horizontal layers to highlight cross-journey dependencies and handoffs:

1. **CS-3 $\rightarrow$ CU-1 (Staff Initiate $\rightarrow$ Customer Receive)**
   - *Type:* Solid Arrow (Green)
   - *Label:* "1. Email Sent with Portal Link"
   - *Meaning:* Staff action of initiating the booking triggers the customer's entry into the journey.
2. **CU-10 $\rightarrow$ CS-4 (Customer Submit $\rightarrow$ Staff Alert)**
   - *Type:* Solid Arrow (Purple)
   - *Label:* "2. Portal Submitted Notification"
   - *Meaning:* Customer submission triggers the notification and locks their view, handing control back to staff.
3. **CS-5 $\rightarrow$ CU-3 (Staff Request Changes $\rightarrow$ Customer Re-entry Loop)**
   - *Type:* Dashed Arrow (Red)
   - *Label:* "3. Request Changes (Revised Status)"
   - *Meaning:* Staff rejects elements or requests modifications. Resets customer portal to editable state with a staff note banner.
4. **CS-6 $\rightarrow$ CU-11 (Staff Approval $\rightarrow$ Customer Confirmation)**
   - *Type:* Solid Arrow (Blue)
   - *Label:* "4. Delphi Writeback Successful"
   - *Meaning:* Staff final approval pushes data to Salesforce/Delphi, transitioning the customer to the final confirmed state.

---

## 🖼️ Interactive UI Screenshot Guides

Each step in Miro will have a clickable toggle button (represented by an Eye icon 👁️ or UI icon). Clicking the button displays a high-fidelity popup frame containing the screenshot of the actual or placeholder interface. Clicking it again hides the screenshot.

### CS Staff Layer Screenshots
1. **Inbox Dashboard (CS-2)**
   - *Component Source:* `ConfServInbox.tsx` (URL: `/cs/inbox`)
   - *Description:* Shows the list of pending and initiated bookings. Highlights the "Initiate" button on a pending row.
   - *Status:* **Exists** (Ready to capture)
2. **Initiate Modal (CS-3)**
   - *Component Source:* `InitiateModal.tsx`
   - *Description:* Shows the popup modal displaying the default invitation email template with auto-populated merge tags (booking names, dates).
   - *Status:* **Exists** (Ready to capture)
3. **CS Review Workspace (CS-5)**
   - *Component Source:* `BookingWorkspace.tsx`
   - *Description:* Shows the version/changelog diff viewer. Highlights the differences between Delphi contract items and customer-submitted modifications with source tags (`source=ai` vs `source=manual`).
   - *Status:* **Exists** (UI ready; diff logic partial)
4. **Delphi Writeback Modal (CS-6)**
   - *Component Source:* Approval toolbar
   - *Description:* Shows the successful push dialog displaying status codes returned from Salesforce.
   - *Status:* **Placeholder** (Red dashed frame: "Delphi API Writeback Integration Pending")

### Customer Layer Screenshots
5. **Customer Invitation Email (CU-1)**
   - *Source:* Outlook / Email client preview
   - *Description:* Shows how the merged email template looks in the client's inbox. Focuses on the primary CTA link above the fold.
   - *Status:* **Exists** (Ready to capture)
6. **OTP Verification & Welcome (CU-2)**
   - *Component Source:* `LandingWelcomeModal` / OTP Gate View
   - *Description:* Displays the 6-digit OTP verification card followed by the Welcome dialog explaining the portal rules.
   - *Status:* **Exists** (Ready to capture)
7. **Portal Landing with Cutoffs (CU-3)**
   - *Component Source:* `ClientPortalPage` Header
   - *Description:* Shows the top banner showing the booking header with warning text regarding cutoff dates: `"Food & Beverage cutoff is Aug 1 (2 days remaining)"` in amber/red.
   - *Status:* **Placeholder** (Red dashed frame: "Cutoff Banner CSS Pending")
8. **Contracted Schedule (CU-4)**
   - *Component Source:* `ClientPortalPage` (Schedule Panel)
   - *Description:* A read-only event table showing dates, rooms, times, and expected attendance imported from Delphi.
   - *Status:* **Placeholder** (Red dashed frame: "Schedule Table View Pending")
9. **Event Workspace & Catalog (CU-5)**
   - *Component Source:* `BookingEventsWorkspaceView`
   - *Description:* Workspace with tabs for each event. Showcases items grouped by BEO categories. Highlights the editable guaranteed attendance fields vs. the read-only expected attendance.
   - *Status:* **Exists** (Ready to capture)
10. **Agenda File Upload Dropzone (CU-6)**
    - *Component Source:* Upload widget
    - *Description:* Draggable file upload zone indicating support for PDF, DOCX, XLSX up to 10MB.
    - *Status:* **Exists** (Ready to capture)
11. **AI Extraction Progress Bar (CU-7)**
    - *Component Source:* Extraction Loader
    - *Description:* Shows progress bar with status indicator (`EXTRACTING (25%)`).
    - *Status:* **Exists** (Ready to capture)
12. **Three-Panel AI Mapping Review (CU-8)**
    - *Component Source:* `ExtractionThreePanelView`
    - *Description:* Shows the tripartite view: PDF original content on the left, mapping rules in the middle, and predicted catalog matching on the right.
    - *Status:* **Exists** (Ready to capture)
13. **Late-Submission Warning Checkbox (CU-10)**
    - *Component Source:* Submit Button dialog
    - *Description:* Appears when past `event_cutoff_date` asking client to confirm: `"I acknowledge that changes made after cutoff are subject to chef approval."`
    - *Status:* **Placeholder** (Red dashed frame: "Late Submission Confirmation UI Pending")
14. **Customer Thank-You Screen (CU-11)**
    - *Component Source:* Submission success page
    - *Description:* Shows a confirmation checkmark and message indicating the portal is now read-only.
    - *Status:* **Placeholder** (Red dashed frame: "Success Screen UI Pending")
