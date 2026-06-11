# Specification: Event Portal End-to-End Frontend Prototype (Firebase Studio Ready)

## 1. Executive Summary & Design Philosophy
This document serves as the Single Source of Truth (SRS) and prototype specification for the **Highgate Event Portal (ConfServ)**. It details the user roles, screen flows, UX guidelines, and copy-paste-ready mock data necessary to construct a complete, high-fidelity frontend prototype (designed to be backed by Firebase Studio or standard Firestore/Auth).

### Design Philosophy
* **Rich Aesthetics:** Sleek, modern look utilizing Outifit or Inter typography, custom Indigo/Slate color palette, glassmorphism containers (`backdrop-filter: blur(12px)`), harmonious gradients, and clean dark-mode transitions.
* **Micro-Animations:** Fluid transitions between wizard steps, skeleton loading states during AI extraction, hover-scaling on action cards, and slide-in notifications.
* **Consolidated Communication:** A unified support hub directly available to the client, combining real-time live chat, asynchronous ticket tracking, AI assistant suggestions, and SMS logs in a single sidebar tab.

---

## 2. User Roles & Personas

```
                     ┌──────────────────┐
                     │   Event Portal   │
                     │   Entry point    │
                     └────────┬─────────┘
                              │
               ┌──────────────┴──────────────┐
               ▼                             ▼
     ┌──────────────────┐           ┌──────────────────┐
     │  Group Planner   │           │  CS Coordinator  │
     │   (Client UI)    │           │    (Staff UI)    │
     └────────┬─────────┘           └────────┬─────────┘
              │                              │
              ├─ OTP Security Gate           ├─ Booking Queue / Filter
              ├─ Cutoff Date Banners         ├─ Initiate Invite Modal
              ├─ Stepper Workspace           ├─ Changelog Diff Review
              ├─ AI Document Upload          ├─ Ticket Support Panel
              └─ Support & Communication     └─ Live Chat Monitoring
```

### 1. The Group Planner (Client)
* **Goal:** Review their contracted schedule, plan menus (Food, Beverage, AV, Setup), upload agenda PDFs for AI extraction, and easily request support.
* **Access:** Enters the portal via a secure token-based URL or email verification OTP code.

### 2. The CS Coordinator / Service Manager (Hotel Staff)
* **Goal:** Review planning queues, check customer submissions, approve BEO diffs before syncing to Delphi, manage property catalogs, and handle tickets/live chat.
* **Access:** Authenticates into the Admin Dashboard with full property management privileges.

### 3. The AI Assistant (Oscar - System Bot)
* **Goal:** Facilitate self-service matching of uploaded documents to catalog items and provide immediate answers to policy questions.
* **Access:** System-integrated service, visible in both client and staff views.

---

## 3. Screen-by-Screen Specification

### Screen 1: Welcome & Identity Verification (OTP Gate)
* **UI Layout:** Minimalist card centered on a subtle gradient background. Implements glassmorphism with an input field for email verification.
* **UX/Interactions:** 
  * Displays "Check your email for a 6-digit access code."
  * Auto-focuses the first digit input, automatically advance cursor across 6 boxes.
  * Shake animation on incorrect code entry.
* **Firebase Binding:** Triggers `Auth.signInWithEmailLink` or mock Firestore verification check.

### Screen 2: Booking Summary & Deadline Warning Banners
* **UI Layout:** Dashboard landing with header card. Prominent sticky warning banners at the top.
* **UX/Interactions:**
  * **Informational Banner:** Yellow warning if `event_cutoff_date` is approaching (F&B changes cutoff).
  * **Critical Banner:** Red warning if `final_guarantee_date` is close (locked edits notice).
  * Animated counts showing days remaining.

### Screen 3: Contracted Event Schedule View
* **UI Layout:** Full-width dedicated panel (not a popup). Displays a timeline grid of contracted events by date, time, function room, and setup style.
* **UX/Interactions:**
  * Expected attendance is read-only (synced from Delphi).
  * Hovering over any event highlights its mapped row.
  * Expand/collapse button to hide schedule details while editing.

### Screen 4: Planning Workspace (Steppers)
* **UI Layout:** Split layout. Left pane contains the vertical navigation stepper: **Food ➔ Beverage ➔ Setup ➔ AV ➔ Notes**. Right pane displays the interactive workspace.
* **UX/Interactions:**
  * **Food/Beverage:** Browse the property's menu catalog (only items marked `show_external: true`). Customer changes guaranteed counts (Expected remains read-only).
  * **Setup/AV:** Dropdowns select layout configurations (e.g., U-Shape, Banquet) and tech items.
  * Auto-save indicator: a pulsing green dot saying "Changes saved to draft" in the top-right corner.

### Screen 5: AI Document Extraction Panel
* **UI Layout:** Three-Panel view overlaying the workspace when a PDF/Word agenda is uploaded:
  ```
  ┌───────────────────────┬─────────────────────────┬────────────────────────┐
  │   1. Source Document  │   2. Extracted Data     │  3. Suggested Catalog  │
  │                       │                         │         Items          │
  │  [PDF Viewer Frame]   │  • Time: 12:00 PM       │  [Appetizer Catalog]   │
  │                       │  • Item: Salmon Fillet  │  Mapped: Pan-Seared    │
  │                       │  • Qty: 50 Guests       │  Salmon [✓] [x]        │
  └───────────────────────┴─────────────────────────┴────────────────────────┘
  ```
* **UX/Interactions:**
  * File dropzone with drag-over glow effect (Max file size 10MB).
  * Loading state displays a circular progress spinner with step percentages: `Parsing (10%) ➔ Extracting (25%) ➔ Matching (70%) ➔ Complete (100%)`.
  * Customers must click Checkmark `[✓]` to approve or `[x]` to reject suggestions before applying them.

### Screen 6: Unified Communication Hub
* **UI Layout:** Collapsible right-hand drawer. Features 3 tabs: **AI Help, Live Chat, and Support Tickets**.
* **UX/Interactions:**
  * **AI Help:** Instant chatbot conversation with automated suggestions.
  * **Live Chat:** Socket-simulated real-time chat with a message indicator badge when a staff member joins.
  * **Support Tickets:** Structured list showing active tickets (e.g., "Request for custom catering price") and their status badges.

### Screen 7: Submission Confirmation (Read-Only)
* **UI Layout:** Full-screen animation card. Confirms the BEO details have been successfully submitted to Highgate staff.
* **UX/Interactions:**
  * Plays a checkmark success animation.
  * Hides all editing tools; changes the main workspace into a read-only layout.
  * Download PDF summary button.

### Screen 8: Staff Booking Dashboard (Queue)
* **UI Layout:** Staff dashboard. Column filters, search bars, and booking cards grouped by date.
* **UX/Interactions:**
  * **Group by Service Manager (CSM) Toggle:** Sorts cards by CSM owner; displays unassigned bookings under a warning flag.
  * **Initiate Modal:** Single-click to select a Delphi booking, configure custom email variables, and dispatch the invitation.

### Screen 9: Staff Booking Review Workspace
* **UI Layout:** Side-by-side comparison. Left shows the original Delphi contract; right shows the customer's portal adjustments.
* **UX/Interactions:**
  * Shows a detailed change log diff (Red highlights for deletions, Green for additions).
  * Mapped items display sources: `[AI Extracted]` or `[Manually Entered]`.
  * **Approve:** Auto-pushes changes to Delphi. **Request Changes:** Unlocks the customer's portal and prompts the CSM to compose a custom revision email.

---

## 4. End-to-End User Flow (Mermaid Blueprint)

```mermaid
flowchart LR
    %% Styling
    classDef client fill:#e8f4fc,stroke:#4A90D9,stroke-width:2px;
    classDef staff fill:#fce4e4,stroke:#D0021B,stroke-width:2px;
    classDef system fill:#e3fce8,stroke:#2e7d32,stroke-width:2px;
    classDef gateway fill:#fff9c4,stroke:#fbc02d,stroke-width:2px;

    %% Steps
    subgraph Client_Flow["Client Portal Journey"]
        C1["Open Email Invite Link"]:::client
        C2{"Access Gate"}:::gateway
        C3["Enter OTP Code"]:::client
        C4["View Deadline Warning Banners"]:::client
        C5["Open Stepper Workspace"]:::client
        C6["Upload Agenda PDF (Optional)"]:::client
        C7["Review AI Suggestions (Three-Panel)"]:::client
        C8["Apply Items to Event"]:::client
        C9["Click Submit (Hook 2)"]:::client
        C10["Lock Workspace to Read-Only"]:::client
    end

    subgraph Staff_Flow["Staff Admin Journey"]
        S1["Select Delphi Booking"]:::staff
        S2["Compose Invitation Email (Method B)"]:::staff
        S3["Receive Submission Alert"]:::staff
        S4["Open Review Workspace (Diff View)"]:::staff
        S5{"Accept Customer Details?"}:::gateway
        S6["Request Revisions (Hook 3)"]:::staff
        S7["Approve Details (Hook 4)"]:::staff
    end

    subgraph Backend_Sync["System Integrations"]
        B1["OTP Verification Generator"]:::system
        B2["AI Extract & Catalog Matcher"]:::system
        B3["Delphi Sync API Writeback"]:::system
        B4["Access Expired Landing Panel"]:::system
    end

    %% Routing
    C1 --> C2
    C2 -->|Token Expired| B4
    C2 -->|Token Valid| C4
    B4 -->|Self-Service Refresh| S2
    B4 -->|Email Match| B1
    B1 --> C3
    C3 --> C4
    C4 --> C5
    C5 --> C6
    C6 --> B2
    B2 --> C7
    C7 --> C8
    C8 --> C9
    C9 --> C10
    C10 --> S3
    
    S1 --> S2
    S2 -->|Send Email (Hook 1)| C1
    S3 --> S4
    S4 --> S5
    S5 -->|No| S6
    S6 -->|Email Context| C4
    S5 -->|Yes| S7
    S7 --> B3
```

---

## 5. Complete Copy-Paste Mock Data Schema (JSON)

### 1. `bookingContext.json`
Represents the core booking details, properties, cutoff thresholds, and CSM owner.
```json
{
  "bookingId": "BK-90218-Bardo",
  "bookingName": "Seven Figure Founders annual sync",
  "propertyName": "Hotel Bardo (Savannah)",
  "hotelCode": "BARDO-SAV-01",
  "arrivalDate": "2026-10-15",
  "departureDate": "2026-10-18",
  "csmName": "Larissa Szynski",
  "csmEmail": "lszynski@hotelbardo.com",
  "csmPhone": "+1 (912) 555-0145",
  "csmAvatar": "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150",
  "eventCutoffDate": "2026-10-01",
  "finalGuaranteeDate": "2026-10-08",
  "status": "INITIATED",
  "daysUntilCutoff": 19,
  "daysUntilGuarantee": 26,
  "requiresOtp": true,
  "allowedOrigins": ["SFF-HQ-01"]
}
```

### 2. `eventSchedule.json`
The read-only contracted schedule of events mapped from Delphi, defining dates, times, room allocations, and setup configurations.
```json
[
  {
    "eventId": "EV-001-Day1",
    "date": "2026-10-15",
    "eventName": "Opening General Session",
    "startTime": "09:00:00",
    "endTime": "12:00:00",
    "functionRoom": "Drayton Ballroom",
    "expectedAttendance": 150,
    "setupStyle": "Theater",
    "comments": "AV rigging required; early staging access at 07:00 AM."
  },
  {
    "eventId": "EV-002-Day1",
    "date": "2026-10-15",
    "eventName": "Welcome Luncheon",
    "startTime": "12:30:00",
    "endTime": "14:00:00",
    "functionRoom": "Saint Bibiana Courtyard",
    "expectedAttendance": 150,
    "setupStyle": "Banquet Round of 10",
    "comments": "Outdoor setup; backup indoor space reserved in Green Room."
  },
  {
    "eventId": "EV-003-Day2",
    "date": "2026-10-16",
    "eventName": "Strategic Brainstorming breakout",
    "startTime": "14:30:00",
    "endTime": "17:30:00",
    "functionRoom": "Forsyth Boardroom",
    "expectedAttendance": 25,
    "setupStyle": "U-Shape",
    "comments": "Whiteboard and markers needed."
  }
]
```

### 3. `menuCatalog.json`
Curated list of menu options and AV configurations marked for customer access.
```json
{
  "food": [
    {
      "itemId": "FD-101",
      "name": "Bardo Continental Breakfast Buffet",
      "description": "Assorted fresh pastries, seasonal sliced fruits, Greek yogurt bar, honey, oatmeal, fresh squeezed juices.",
      "unitPrice": 32.00,
      "priceType": "Per Person",
      "category": "Breakfast"
    },
    {
      "itemId": "FD-102",
      "name": "Pan-Seared Atlantic Salmon Fillet",
      "description": "Meyer lemon glaze, local heirloom wild rice, roasted organic asparagus.",
      "unitPrice": 48.00,
      "priceType": "Per Person",
      "category": "Lunch"
    },
    {
      "itemId": "FD-103",
      "name": "Prime Rib Carving Station",
      "description": "Slow-roasted rosemary garlic rub, horseradish cream, artisanal dinner rolls.",
      "unitPrice": 65.00,
      "priceType": "Per Person",
      "category": "Dinner"
    }
  ],
  "beverage": [
    {
      "itemId": "BV-201",
      "name": "Artisanal Coffee & Tea Station",
      "description": "Bardo signature roast coffee, decaf, selection of herbal teas, almond & whole milk, syrups.",
      "unitPrice": 12.00,
      "priceType": "Per Person / Hourly",
      "category": "N/A Beverages"
    },
    {
      "itemId": "BV-202",
      "name": "Premium Open Bar Package",
      "description": "Top-shelf vodka, gin, whiskey, rum, select local craft beers, import wines, soft drinks.",
      "unitPrice": 25.00,
      "priceType": "Per Person / Hourly",
      "category": "Alcoholic Packages"
    }
  ],
  "av": [
    {
      "itemId": "AV-301",
      "name": "Wireless Handheld Microphone",
      "description": "Professional UHF mic kit with receiver and staging clip.",
      "unitPrice": 150.00,
      "priceType": "Daily flat rate",
      "category": "Audio"
    },
    {
      "itemId": "AV-302",
      "name": "High-Definition Staging Projector Pack",
      "description": "8,000 Lumen laser projector, tripod screen, HDMI distribution box, cables.",
      "unitPrice": 450.00,
      "priceType": "Daily flat rate",
      "category": "Video"
    }
  ]
}
```

### 4. `activeWorkspace.json`
The client's active event selections (combining manual configurations and accepted AI Extractions).
```json
{
  "eventId": "EV-001-Day1",
  "guaranteedAttendance": 140,
  "selections": [
    {
      "itemId": "FD-101",
      "name": "Bardo Continental Breakfast Buffet",
      "quantity": 140,
      "unitPrice": 32.00,
      "source": "AI_EXTRACTED",
      "acceptedAt": "2026-06-10T14:32:00Z"
    },
    {
      "itemId": "AV-302",
      "name": "High-Definition Staging Projector Pack",
      "quantity": 1,
      "unitPrice": 450.00,
      "source": "MANUAL",
      "acceptedAt": "2026-06-10T14:35:00Z"
    }
  ],
  "customSetupNotes": "Need two high-top registration tables placed outside the ballroom door starting at 08:00 AM.",
  "lastSaved": "2026-06-10T14:35:22Z"
}
```

### 5. `changelogDiff.json`
The change history presented to the CS coordinator showing exactly what was added, modified, or deleted since the workspace was initiated.
```json
[
  {
    "itemId": "FD-101",
    "fieldName": "guaranteedQuantity",
    "changeType": "ADDED",
    "originalValue": null,
    "newValue": 140,
    "source": "AI_EXTRACTED",
    "timestamp": "2026-06-10T14:32:00Z"
  },
  {
    "itemId": "AV-302",
    "fieldName": "quantity",
    "changeType": "MODIFIED",
    "originalValue": 0,
    "newValue": 1,
    "source": "MANUAL",
    "timestamp": "2026-06-10T14:35:00Z"
  },
  {
    "itemId": "FD-999",
    "fieldName": "itemSelection",
    "changeType": "DELETED",
    "originalValue": "Assorted Croissant Platter",
    "newValue": null,
    "source": "MANUAL",
    "timestamp": "2026-06-10T14:36:12Z"
  }
]
```

### 6. `supportTickets.json`
A listing of the customer's asynchronous support inquiries and status trackers.
```json
[
  {
    "ticketId": "TK-9281-Bardo",
    "category": "Menu Customization Request",
    "subject": "Vegan alternatives for Day 1 Welcome Luncheon",
    "status": "IN_PROGRESS",
    "createdAt": "2026-06-09T09:12:00Z",
    "updatedAt": "2026-06-10T11:45:00Z",
    "messages": [
      {
        "sender": "CLIENT",
        "senderName": "Sarah Jenkins (SFF Planner)",
        "messageText": "Hi Larissa! We have about 12 guests attending the luncheon who have requested gluten-free and vegan alternatives. Can we swap the salmon fillet for a marinated tofu steak or similar option?",
        "timestamp": "2026-06-09T09:12:00Z"
      },
      {
        "sender": "STAFF",
        "senderName": "Larissa Szynski (CSM)",
        "messageText": "Hi Sarah! Yes, absolutely. Chef can prepare a Grilled Marinated Tofu Steak served with quinoa salad. I will add this option to your workspace under 'Vegetarian Lunch Option'. Let me get the price confirmed and I'll update you here.",
        "timestamp": "2026-06-10T11:45:00Z"
      }
    ]
  }
]
```

### 7. `chatSession.json`
Real-time messaging thread session between customer and staff (or AI Agent).
```json
{
  "chatSessionId": "CS-0091-Bardo",
  "bookingId": "BK-90218-Bardo",
  "status": "ACTIVE",
  "messages": [
    {
      "sender": "CLIENT",
      "senderName": "Sarah Jenkins",
      "messageText": "Hello! Quick question, is setup labor included in the $450 daily flat rate for the high-definition staging projector pack?",
      "timestamp": "2026-06-10T15:30:10Z"
    },
    {
      "sender": "SYSTEM_AI",
      "senderName": "Oscar (AI Helper)",
      "messageText": "Hello Sarah! Yes, for Hotel Bardo Savannah, setup and tear-down labor by our AV partner Advanced AV is fully included in the daily flat rate. Let me know if you'd like me to help add this to your Day 1 event workspace!",
      "timestamp": "2026-06-10T15:30:12Z"
    },
    {
      "sender": "CLIENT",
      "senderName": "Sarah Jenkins",
      "messageText": "Excellent! Yes, please do.",
      "timestamp": "2026-06-10T15:30:45Z"
    },
    {
      "sender": "SYSTEM_AI",
      "senderName": "Oscar (AI Helper)",
      "messageText": "I have successfully added the 'High-Definition Staging Projector Pack' to your Opening General Session. You can see it in your AV stepper pane now.",
      "timestamp": "2026-06-10T15:30:48Z"
    }
  ]
}
```

### 8. `smsLogs.json`
SMS logs captured from direct mobile phone testing (representing Twilio forwarding).
```json
[
  {
    "smsId": "SMS-00812-Twilio",
    "customerMobile": "+1 (404) 555-9876",
    "virtualLine": "+1 (912) 555-8888",
    "direction": "INBOUND",
    "messageBody": "Hey Larissa, our flights got delayed. Will we still have access to the Forsyth boardroom for the setup review at 3 PM today?",
    "timestamp": "2026-06-10T10:15:00Z",
    "forwardedTo": "+1 (912) 555-0145"
  },
  {
    "smsId": "SMS-00813-Twilio",
    "customerMobile": "+1 (404) 555-9876",
    "virtualLine": "+1 (912) 555-8888",
    "direction": "OUTBOUND",
    "messageBody": "Hi Sarah! Yes, the boardroom is blocked all day starting at 10 AM. Your access remains valid. Safe travels!",
    "timestamp": "2026-06-10T10:18:10Z",
    "forwardedFrom": "+1 (912) 555-0145"
  }
]
```

---

## 6. Firebase Studio Integration Guide

To bind this prototype frontend to Firebase, implement the following collection schemas and security constraints:

### Collection 1: `bookings`
* **Documents:** Map directly to `bookingContext.json`.
* **Sub-Collections:** 
  * `bookings/{bookingId}/schedule` (maps to list in `eventSchedule.json`)
  * `bookings/{bookingId}/workspace` (maps to `activeWorkspace.json` per event)
  * `bookings/{bookingId}/changelog` (maps to `changelogDiff.json`)

### Collection 2: `tickets`
* **Documents:** Map directly to `supportTickets.json`.
* **Indexing:** Must support a composite index on `bookingId` + `status` to filter active tickets for the CSM view.

### Collection 3: `chat_sessions`
* **Documents:** Map to `chatSession.json`.
* **Real-time Trigger:** Listen to updates on the `messages` array for instant message rendering on the client portal chat widget.

### Collection 4: `sms_logs`
* **Documents:** Map to `smsLogs.json` to render texting exchanges on the CSM dashboard activity monitor.

### Access Rules (Firebase Security Rules)
```javascript
service cloud.firestore {
  match /databases/{database}/documents {
    // Client security
    match /bookings/{bookingId} {
      allow read, write: if request.auth != null && request.auth.token.bookingId == bookingId;
    }
    // CSM / staff dashboard security
    match /bookings/{bookingId}/{document=**} {
      allow read, write: if request.auth.token.role == 'CSM';
    }
  }
}
```
