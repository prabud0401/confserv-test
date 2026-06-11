# TaskList — Conf Serv

## 1. Meeting Overview
This meeting, held on 2026-04-06, involved Barath R. Bangalore, Ileana Gaskill, Ash Shaaban, Fouzaan Mohammed Hussain, Nazeefa Anees, Prabudeva Udayasooriya, Kasun Withuladarma, Lahiru Sandaruwan, Abdullah Maqsood, Laura S, Nazeena M, and Prabhu. The primary purpose was to update on backend refactoring, progress on the LLM testing framework, and discuss the workflow for BEO (Banquet Event Order) submission and change management between the portal and Delphi. Key discussions revolved around ensuring data consistency, improving the user experience for managing client changes, and facilitating client sign-off on event documents.

## 2. Functional Requirements

### FR-1: Sandbox Environment for Testing
- **Discussed at:** 00:00:28
- **Raised by:** Barath R. Bangalore
- **Priority:** Not stated
- **Description:** A sandbox environment is required to facilitate comprehensive testing of the Conf Serv system. This environment is crucial for developers and QA to test features, integrations, and bug fixes without affecting the live production system. It provides a controlled space to validate new functionalities and ensure system stability before deployment.

Specifically, the sandbox environment must support API access for testing the system's front-end capabilities, particularly concerning BEO creation, modification, and Banquet Check details. The specific API functionalities (e.g., read-only access, specific endpoints for BEO creation/modification, Banquet Check details, user management) that need to be exposed and enabled for testing within this Delphi sandbox environment still need to be clearly defined and provided. The development team (Fouzaan Mohammed Hussain) is responsible for this definition.
- **Acceptance Criteria:** Given a testing scenario, When accessing the sandbox environment, Then the system components behave predictably and provide the necessary API access points for comprehensive testing of BEO and Banquet Check functionalities.
- **Screenshot References:** screenshots/screenshot_001_00-00-00.png (Meeting start, setting context for overall project needs)

### FR-2: API Access Setup
- **Discussed at:** 00:00:38
- **Raised by:** Barath R. Bangalore
- **Priority:** Not stated
- **Description:** API access needs to be fully set up and configured within the sandbox environment to facilitate in-depth testing of the system's front-end. This involves enabling the necessary API endpoints and ensuring proper authentication and authorization mechanisms are in place for the testing team. Abdul is responsible for sending instructions on how to set up the API access in the Delphi Sandbox, ensuring that Ileana and the team can proceed with their testing efforts.
- **Acceptance Criteria:** Given a valid user account, When attempting to access system APIs from the sandbox environment, Then API calls are successfully authenticated and authorized, allowing for data interaction as defined by the API specifications.
- **Screenshot References:** screenshots/screenshot_001_00-00-00.png (Meeting start, context for technical setup)

### FR-3: Side-by-Side Data Comparison
- **Discussed at:** 00:02:45
- **Raised by:** Barath R. Bangalore
- **Priority:** Not stated
- **Description:** The system must implement a feature to display original input documents (such as PDFs or emails) side-by-side with the data that has been extracted by the system's LLM (Large Language Model). This visual comparison is essential for users to quickly verify the accuracy of the LLM's extraction process, identifying any discrepancies or errors. The left panel will show the extracted structured data, while the right panel will display the source document, allowing for direct visual validation and correction.
- **Acceptance Criteria:** Given a BEO document derived from a PDF or email, When viewing the document in the portal, Then the original PDF/email content is displayed alongside the structured, extracted data in two distinct, synchronized panels.
- **Screenshot References:** screenshots/screenshot_002_00-03-00.png (Chronologically closest screenshot to the discussion on LLM testing framework, showing general UI elements)

### FR-4: Intelligent Extraction Flagging
- **Discussed at:** 00:02:57
- **Raised by:** Barath R. Bangalore
- **Priority:** Not stated
- **Description:** The system should incorporate intelligent 'agents' or mechanisms to automatically flag instances of incorrect or questionable data extractions performed by the LLM. When an agent identifies a potential error, it should prompt the user for correction. This proactive flagging helps improve the overall accuracy and reliability of the data extraction process by drawing attention to areas that require human review and intervention.
- **Acceptance Criteria:** Given an LLM extraction containing an identified inaccuracy, When the system processes the extracted data, Then an alert or visual indicator is presented to the user, prompting them to review and correct the flagged information.
- **Dependencies:** UIR-6 (UI/UX for LLM Extraction Feedback) - *Note: UIR-6 is not present in the given JSON/context, but this dependency was in the original TaskList. Assuming it refers to a future UI/UX requirement for feedback.*
- **Screenshot References:** screenshots/screenshot_002_00-03-00.png (Chronologically closest screenshot to the discussion on LLM testing framework, showing general UI elements)

### FR-5: LLM Correction History Tracking
- **Discussed at:** 00:03:17
- **Raised by:** Barath R. Bangalore
- **Priority:** Not stated
- **Description:** The system needs to build and maintain a comprehensive history of all requests made to the LLMs for data corrections. This history will serve as a learning mechanism for the LLM, enabling it to improve its extraction accuracy over time by learning from past user corrections. Each entry in the history should log the original incorrect extraction, the user-provided correction, and any contextual information relevant to the fix. This historical data will then be leveraged for future extraction improvements.
- **Acceptance Criteria:** Given a user correction to an LLM extraction, When the correction is submitted, Then the system stores the original extraction, the corrected data, and relevant context in a searchable history log, and this history is used to inform future LLM behavior.
- **Dependencies:** FR-4 (Intelligent Extraction Flagging), UIR-6 (UI/UX for LLM Extraction Feedback) - *Note: UIR-6 is not present in the given JSON/context, but this dependency was in the original TaskList. Assuming it refers to a future UI/UX requirement for feedback.*
- **Screenshot References:** screenshots/screenshot_002_00-03-00.png (Chronologically closest screenshot to the discussion on LLM testing framework, showing general UI elements)

### FR-6: BEO Review and Acceptance in Portal
- **Discussed at:** 00:05:59
- **Raised by:** Ileana Gaskill
- **Priority:** Not stated
- **Description:** The workflow must ensure that the Conference Services (CS) or catering person has a dedicated opportunity to view and explicitly accept a BEO (Banquet Event Order) within the portal before it is formally pushed to Delphi. This intermediate review and acceptance step is critical to ensure that all details, as agreed with the customer and reflected in the portal, are accurate and finalized from the CS perspective before becoming a formal record in Delphi. It prevents premature or unapproved versions from entering the final system of record.
- **Acceptance Criteria:** Given a BEO draft in the portal, When the CS or catering person completes their review, Then a clear option to 'Accept' or 'Approve' the BEO is presented, and upon selection, the BEO is marked for submission to Delphi (or pushed directly if auto-submit is enabled and configured).
- **Screenshot References:** screenshots/screenshot_003_00-04-53.png (Conference Services Portal admin view, showing event status), screenshots/screenshot_018_00-37-21.png (BEO document with approve/submit buttons)

### FR-7: AI-Powered Email Change Extraction
- **Discussed at:** 00:27:00
- **Raised by:** Fouzaan Mohammed Hussain
- **Priority:** Not stated
- **Description:** The system should use AI to automatically extract specific changes and updates from incoming customer emails that pertain to BEO details. This functionality aims to streamline the process of updating event orders by converting unstructured email content into structured, actionable data points.
- **Acceptance Criteria:** Given an email containing BEO-related changes, When the email is processed by the system, Then the AI accurately identifies and extracts the relevant changes, presenting them in a structured format for user review.
- **Screenshot References:** screenshots/screenshot_011_00-26-58.png (Emails tab within a client event), screenshots/screenshot_012_00-27-00.png (Event details, where email changes would be processed and applied)

### FR-8: 'Apply Changes' Functionality
- **Discussed at:** 00:27:14
- **Raised by:** Fouzaan Mohammed Hussain
- **Priority:** Not stated
- **Description:** A dedicated button or mechanism is required to allow users to apply the AI-extracted changes to the BEO draft. This provides explicit control over which AI-identified modifications are incorporated into the document, allowing for manual verification before update.
- **Acceptance Criteria:** Given a list of AI-extracted changes from an email, When the user reviews and selects the changes, Then a clear 'Apply Changes' button is available, and upon activation, the selected changes are integrated into the BEO draft.
- **Screenshot References:** screenshots/screenshot_011_00-26-58.png (Emails tab, where the apply button would likely be), screenshots/screenshot_014_00-30-00.png (Event Overview, where changes would be reflected)

### FR-9: Version History with Before/After Comparison
- **Discussed at:** 00:28:40
- **Raised by:** Fouzaan Mohammed Hussain
- **Priority:** Not stated
- **Description:** The system must provide a comprehensive version history feature that explicitly shows 'Before' and 'After' comparisons for each revision of the BEO. This allows users to easily track and understand all modifications made over time, providing transparency and accountability for changes to room setup, catering, or other event details.
- **Acceptance Criteria:** Given a BEO with multiple revisions, When viewing the version history, Then each revision displays clear 'Before' and 'After' states of the modified sections or fields.
- **Screenshot References:** screenshots/screenshot_013_00-28-38.png (Versions tab within a client event, displaying revision history with 'Before' and 'After' comparisons of changes in room setup)

### FR-10: Customer Communication on Changes
- **Discussed at:** 00:32:44
- **Raised by:** Ileana Gaskill
- **Priority:** High
- **Description:** The system should enable users (CS or catering personnel) to directly respond to customers regarding received changes. This functionality should allow for clear communication, indicating which changes have been accepted and, for rejected items, offering viable alternatives. This streamlines the customer feedback loop and maintains transparency.
- **Acceptance Criteria:** Given customer-requested changes, When the CS person processes them in the portal, Then the system provides an interface to compose a response, detailing accepted changes and offering alternatives for unaccepted ones, which can then be sent to the customer.
- **Screenshot References:** screenshots/screenshot_016_00-33-00.png (General UI context for viewing and managing event details where this communication feature would appear)

### FR-11: Electronic Signature Integration (DocuSign)
- **Discussed at:** 00:38:04
- **Raised by:** Barath R. Bangalore
- **Priority:** High
- **Description:** The system should integrate with DocuSign (or a similar electronic signature service) to facilitate clients electronically signing documents such as the Banquet Check or the final BEO. This streamlines the approval process, reduces reliance on physical signatures, and enhances operational efficiency and record-keeping.
- **Acceptance Criteria:** Given a finalized client-facing document (e.g., Banquet Check), When the document is sent for client sign-off, Then it can be seamlessly sent via DocuSign, and the system records the status of the electronic signature.
- **Screenshot References:** screenshots/screenshot_018_00-37-21.png (Banquet Event Order document from 'Highgate Hotel', showing signature fields, indicating where DocuSign integration would apply)

### FR-12: Banquet Check Client Sign-off
- **Discussed at:** 00:39:37
- **Raised by:** Ileana Gaskill
- **Priority:** High
- **Description:** The system must specifically facilitate client sign-off on the 'Banquet Check' document. This document contains the final charges and is critical for internal accounting processes, including matching with POS (Point of Sale) systems and actuals in Delphi. Ensuring client sign-off on this document provides a formal agreement on costs and event execution.
- **Acceptance Criteria:** Given a completed Banquet Check, When presented to the client, Then the system enables a clear sign-off process (e.g., via DocuSign or similar), with the signed document being recorded and accessible for internal reconciliation.
- **Screenshot References:** screenshots/screenshot_018_00-37-21.png (BEO document, conceptually where the Banquet Check would also be displayed for client review and sign-off, as it contains final charges)

## 3. Frontend/UI Requirements

### UIR-1: Email Threading/Nesting
- **Discussed at:** 00:27:35
- **Raised by:** Fouzaan Mohammed Hussain
- **Priority:** Not stated
- **Description:** The system's email view within the client event interface should implement threading or nesting of communications, similar to popular email clients like Outlook. This will organize back-and-forth email exchanges into cohesive conversations, making it easier for users to track discussions and contextualize changes related to a BEO.
- **Acceptance Criteria:** Given a series of related emails concerning a client event, When viewing emails in the portal, Then they are visually grouped into threads, showing their chronological order and replies.
- **Screenshot References:** screenshots/screenshot_011_00-26-58.png (UI showing the 'Emails' tab within a client event, demonstrating email communication tracking, where threading would be implemented)

### UIR-2: Tabbed Document Attachments
- **Discussed at:** 00:27:56
- **Raised by:** Fouzaan Mohammed Hussain
- **Priority:** Not stated
- **Description:** The user interface should allow different documents attached to a BEO (e.g., multiple PDFs, images, external files) to be viewed in separate, accessible tabs. This provides a clear and organized way to manage and reference all supporting documentation without cluttering the main view.
- **Acceptance Criteria:** Given a BEO with multiple attached documents, When viewing the event details, Then each attached document is accessible via a distinct tab, allowing users to switch between them easily.
- **Screenshot References:** screenshots/screenshot_011_00-26-58.png (UI showing the 'Emails' tab within a client event, where attachments would be managed and displayed in tabs)

### UIR-3: Consolidated View of Changes
- **Discussed at:** 00:33:53
- **Raised by:** Ash Shaaban
- **Priority:** High
- **Description:** The system needs to provide a single, cohesive, and easily digestible view (e.g., an Excel-like list or a master list) that summarizes all changes accumulated across multiple client communications (e.g., several emails) over a period. This aims to present a holistic overview of modifications, allowing users to efficiently review and manage changes collectively rather than by individual email.
- **Acceptance Criteria:** Given a series of client communications containing BEO changes, When accessing the event's change management interface, Then a consolidated list or table displays all proposed changes, with their source (e.g., email), status (accepted, rejected, alternative), and date.
- **Screenshot References:** screenshots/screenshot_016_00-33-00.png (General UI context for viewing and managing event details where this consolidated view would appear, possibly as a new tab or section)

### UIR-4: Persistent UI Elements on Long Documents
- **Discussed at:** 00:38:25
- **Raised by:** Ash Shaaban
- **Priority:** Not stated
- **Description:** Crucial UI elements, specifically the 'Approve', 'Print BEO', and 'Submit BEO to Delphi' buttons, should be "headered" or otherwise made persistent/visible on the screen even when users scroll down long documents like the BEO. This ensures these actions are always readily available without requiring the user to scroll back to the top, improving usability for extensive documents.
- **Acceptance Criteria:** Given a BEO document that requires scrolling to view entirely, When scrolling down the document, Then the 'Approve', 'Print BEO', and 'Submit BEO to Delphi' buttons remain fixed and visible in a designated area (e.g., a sticky header or footer).
- **Screenshot References:** screenshots/screenshot_018_00-37-21.png (Displaying a 'Banquet Event Order' document with 'Approve', 'Print BEO', 'Submit BEO to Delphi' buttons, illustrating where they should be persistent)