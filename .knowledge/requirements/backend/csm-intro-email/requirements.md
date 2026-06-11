# Task: CSM Intro Email Template & Localized Overrides

## Source Document
Path: `C:\Users\prabu\Downloads\CSM Intro Email Template 060826.docx`

## Context
From the 2026-06-08 Client Sync meeting (Hotel Bardo):
> "Email Templates: Larissa will send her finalized outbound email template. Barath requested she highlight the editable sections (like cutoff dates) so the backend can support localized overrides."

**Email Chain (June 8-9, 2026):**
- **Larissa Szynski** sent the template to Barath & Ileana: *"See attached - still working on the event portal verbiage. Let me know if you have any additional ideas on the template."*
- **Barath** forwarded the template to the Blue Ocean engineering team (Prabudeva, Kasun, Sasindu, Hassan).
*(Note: The floating text "Event Portal verbiage" in the template is a placeholder for future copy from Larissa.)*

## Template Content & Identified Dynamic Fields

Below is the text extracted from the document, with the dynamic fields that the backend needs to support.

```text
Hello [First Name]
It's a pleasure to meet you! We're delighted to welcome the [Booking Post As] to Hotel Bardo on [Arrival]. 

My name is [Service Manager], and I will serve as your primary point of contact for all meetings, food & beverage, accounting matters, and on-site logistics. [Group Rooms Name] will support guest room coordination to ensure a seamless stay for your attendees. We're truly excited to partner with you on this program and look forward to bringing your vision to life. Event Portal verbiage
Below, you'll find key planning guidelines, deadlines, and an operational overview to help guide the process. 

I'd love to schedule a planning call to review the details together and ensure we're fully aligned. Please let me know a time that's most convenient for you.

DETAILS & DUE DATES
Room Block
Please use the attached Rooming List template and submit it to [Group Reservations] and me by [7days prior to Room Cut Off Date] OR here is the personalized [link] for individuals to make their reservations.
For any reservation updates, please send them to Group Rooms

Billing: Rooms [Room, Tax, DAF, Parking, Incidentals to MASTER or IPO]
Cutoff Date: [Cutoff Date].

Food & Beverage Selections
Please use the link for the Hotel Bardo Event Menu 
Please provide F&B Selections by [30 days prior to first event].
Please confirm Final Guarantees by [14 days prior to first event].

Insider Details
We would like to learn more about you, the event and your on-site experience. Please complete the Insider Details found HERE by [within the next 7 days].

Agenda & Setup
Please see the contracted Schedule of Events below. Please access our Event Portal to confirm your Agenda and Setup details.
[Schedule of Events Grid]

Billing
Accounting will follow the contracted schedule of deposits; final deposit balance will be accumulated based on final F&B selections and details, please note that there is a 4% surcharge on your estimated bill to cover any overage or incidentals during your stay. The 4% will be refunded if it is not used. 

BILLING & ONSITE AMENITIES
Valet/Parking - Overnight Valet parking is $55. Event/Day Valet parking is $20 + taxes. 
Dining - Experience Hotel Bardo's signature dining at Saint Bibiana, where seasonal menus and craft cocktails celebrate the property's storied past. Menus can be found HERE. Parties of six or more are required to select from our family-style menus in advance. Please note that any events hosted in our food and beverage outlets do not apply toward the contracted food and beverage minimum.
Amenities - Treat your guests to a thoughtful welcome amenity upon arrival. Please see the amenities list attached, and submit orders by Friday, January 9, 2026.
Handouts & Room Drops - Generic Room Drops are available at $8+ per room and personalized Room Drops are available at $12 per room. Room drop lists must be submitted no later than two weeks prior to arrival
Wifi - complimentary for all guests. No room number, name, or password is required.
Shipping & Handling - Please feel free to ship items to the hotel up to three days prior to arrival. See below the handling fee per box 
1-10 Pounds - $6 per package
11-60 Pounds - $12 per package

Shipments may be sent to the address below:
Hotel BardoC/O (Group Name & Event Date(s))
Attention: Event Manager Name700 Drayton Street, Savannah GA 31401
 
Preferred Outside Vendors:
DMC - Outside DMC, Savannah DMC, Juice Studios
Transportation - Our preferred transportation vendors 
Audio Visual - Please submit all Audio-Visual needs to our exclusive partner, Sam Eufemia with Advanced AV
```

## Editable / Overridable Fields for Backend

The following variables need to be automatically injected from Delphi API mappings, but also editable by the CSM before dispatch:

- `[First Name]` -> Contact First Name
- `[Booking Post As]` -> Booking Name
- `[Arrival]` -> Arrival Date
- `[Service Manager]` -> Service Manager Name
- `[Group Rooms Name]` -> Group Rooms Coordinator
- `[Group Reservations]` -> Group Reservations Email/Contact
- `[7days prior to Room Cut Off Date]` -> Computed Date (Room Cutoff - 7 Days)
- `[link]` -> Booking Link (Manual or API if available)
- `[Room, Tax, DAF, Parking, Incidentals to MASTER or IPO]` -> Billing Arrangements
- `[Cutoff Date]` -> Delphi Room Cutoff Date
- `[30 days prior to first event]` -> Computed Date (First Event - 30 Days)
- `[14 days prior to first event]` -> Computed Date (First Event - 14 Days)
- `[within the next 7 days]` -> Computed Date (Today + 7 Days)
- `[Schedule of Events Grid]` -> Dynamic HTML Grid rendering the BEO/Schedule of Events
