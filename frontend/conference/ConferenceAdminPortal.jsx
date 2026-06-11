import React, { useState, useRef, useEffect } from "react";
import Navbar from "../../components/navbar";
import Footer from "../../components/footer";
import PageHeader from "../../components/PageHeader";
import ConferenceStepper from "../../components/ConferenceStepper";
import { toast } from "react-toastify";
import { sendConfServEmailWithLink, sendConfServReminder } from "../../lib/api";
import {
  CalendarMonth,
  AccessTime,
  Person,
  Category,
  MeetingRoom,
  Groups,
  AttachMoney,
  Edit,
  Restaurant,
  LocalBar,
  SpeakerGroup,
  EventSeat,
  CheckCircle,
  Description,
  Print,
  KeyboardArrowDown,
  Check,
  Event,
  Search,
  Visibility,
  Send,
  Close,
  Warning,
  Schedule,
  ThumbUp,
  ThumbDown,
  Comment,
  History,
  Notifications,
  ArrowBack,
  MoreVert,
  Refresh,
  Download,
  Email,
  Phone,
  Business,
  TrendingUp,
  HourglassEmpty,
  Cancel,
  Done,
  PendingActions,
  Assignment
} from "@mui/icons-material";

// Status Badge Component
const StatusBadge = ({ status }) => {
  const statusConfig = {
    pending: { bg: "bg-amber-100", text: "text-amber-700", label: "Pending Review" },
    in_review: { bg: "bg-blue-100", text: "text-blue-700", label: "In Review" },
    changes_requested: { bg: "bg-orange-100", text: "text-orange-700", label: "Changes Requested" },
    approved: { bg: "bg-green-100", text: "text-green-700", label: "Approved" },
    submitted_to_delphi: { bg: "bg-purple-100", text: "text-purple-700", label: "Submitted to Delphi" },
    rejected: { bg: "bg-red-100", text: "text-red-700", label: "Rejected" },
    draft: { bg: "bg-gray-100", text: "text-gray-600", label: "Draft" }
  };

  const config = statusConfig[status] || statusConfig.pending;

  return (
    <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${config.bg} ${config.text}`}>
      {config.label}
    </span>
  );
};

// Progress Indicator Component
const ProgressIndicator = ({ step, totalSteps = 4 }) => {
  const percentage = (step / totalSteps) * 100;
  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
        <div
          className={`h-full transition-all ${step === totalSteps ? "bg-green-500" : "bg-[#32373F]"}`}
          style={{ width: `${percentage}%` }}
        />
      </div>
      <span className="text-xs text-gray-500 whitespace-nowrap">{step}/{totalSteps}</span>
    </div>
  );
};

// Field Review Component for approve/reject at field level
// isChanged: true if client modified this field (requires approval)
// showApprovalControls: only show approve/reject buttons if field was changed
const FieldReviewCard = ({ 
  fieldName, 
  fieldValue, 
  fieldStatus, 
  onApprove, 
  onReject, 
  onRequestChange, 
  comment,
  onCommentChange,
  icon: Icon,
  isChanged = false
}) => {
  const [showCommentBox, setShowCommentBox] = useState(false);
  const [localComment, setLocalComment] = useState(comment || "");

  // Different styling based on whether field was changed
  const getStatusColors = () => {
    if (isChanged) {
      // Changed fields - highlight with amber border by default, then show approval status
      if (fieldStatus === "approved") return "border-green-300 bg-green-50";
      if (fieldStatus === "rejected") return "border-red-300 bg-red-50";
      if (fieldStatus === "change_requested") return "border-orange-300 bg-orange-50";
      return "border-amber-400 bg-amber-50"; // Pending approval - highlighted
    }
    // Unchanged fields - normal styling
    return "border-gray-200 bg-white";
  };

  return (
    <div className={`rounded-lg border-2 p-3 transition-all ${getStatusColors()}`}>
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-2 flex-1">
          {Icon && (
            <div className={`w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 ${
              isChanged && !fieldStatus ? "bg-amber-100" : "bg-gray-100"
            }`}>
              <Icon className={isChanged && !fieldStatus ? "text-amber-600" : "text-gray-500"} style={{ fontSize: 14 }} />
            </div>
          )}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <p className="text-xs text-gray-500 font-medium">{fieldName}</p>
              {isChanged && (
                <span className="px-1.5 py-0.5 bg-amber-500 text-white text-[10px] font-semibold rounded">
                  MODIFIED
                </span>
              )}
            </div>
            <p className="text-sm font-semibold text-[#32373F] mt-0.5">{fieldValue || "Not specified"}</p>
          </div>
        </div>

        {/* Action buttons - Only show if field was changed and needs approval */}
        {isChanged && (
          <div className="flex items-center gap-1">
            <button
              onClick={onApprove}
              className={`p-1.5 rounded-lg transition-all ${
                fieldStatus === "approved" 
                  ? "bg-green-500 text-white" 
                  : "bg-gray-100 text-gray-500 hover:bg-green-100 hover:text-green-600"
              }`}
              title="Approve"
            >
              <Check style={{ fontSize: 14 }} />
            </button>
            <button
              onClick={onReject}
              className={`p-1.5 rounded-lg transition-all ${
                fieldStatus === "rejected" 
                  ? "bg-red-500 text-white" 
                  : "bg-gray-100 text-gray-500 hover:bg-red-100 hover:text-red-600"
              }`}
              title="Reject"
            >
              <Close style={{ fontSize: 14 }} />
            </button>
            <button
              onClick={() => setShowCommentBox(!showCommentBox)}
              className={`p-1.5 rounded-lg transition-all ${
                fieldStatus === "change_requested" 
                  ? "bg-orange-500 text-white" 
                  : "bg-gray-100 text-gray-500 hover:bg-orange-100 hover:text-orange-600"
              }`}
              title="Request Change"
            >
              <Comment style={{ fontSize: 14 }} />
            </button>
          </div>
        )}
      </div>

      {/* Status indicator - only for changed fields */}
      {isChanged && fieldStatus && fieldStatus !== "pending" && (
        <div className={`mt-2 flex items-center gap-1.5 text-xs font-medium ${
          fieldStatus === "approved" ? "text-green-600" :
          fieldStatus === "rejected" ? "text-red-600" :
          "text-orange-600"
        }`}>
          {fieldStatus === "approved" && <CheckCircle style={{ fontSize: 12 }} />}
          {fieldStatus === "rejected" && <Cancel style={{ fontSize: 12 }} />}
          {fieldStatus === "change_requested" && <Warning style={{ fontSize: 12 }} />}
          <span className="capitalize">{fieldStatus.replace("_", " ")}</span>
        </div>
      )}

      {/* Pending approval indicator for changed fields */}
      {isChanged && !fieldStatus && (
        <div className="mt-2 flex items-center gap-1.5 text-xs font-medium text-amber-600">
          <Warning style={{ fontSize: 12 }} />
          <span>Requires approval</span>
        </div>
      )}

      {/* Comment box */}
      {showCommentBox && (
        <div className="mt-2 space-y-2">
          <textarea
            value={localComment}
            onChange={(e) => setLocalComment(e.target.value)}
            placeholder="Add a comment explaining the requested change..."
            className="w-full px-3 py-2 text-xs border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent resize-none"
            rows={2}
          />
          <div className="flex gap-2">
            <button
              onClick={() => {
                onRequestChange(localComment);
                setShowCommentBox(false);
              }}
              className="px-3 py-1.5 bg-orange-500 text-white text-xs font-medium rounded-lg hover:bg-orange-600 transition"
            >
              Request Change
            </button>
            <button
              onClick={() => setShowCommentBox(false)}
              className="px-3 py-1.5 bg-gray-100 text-gray-600 text-xs font-medium rounded-lg hover:bg-gray-200 transition"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Existing comment display */}
      {comment && !showCommentBox && (
        <div className="mt-2 bg-white/50 rounded p-2 border border-orange-200">
          <p className="text-xs text-orange-700">
            <span className="font-medium">Comment:</span> {comment}
          </p>
        </div>
      )}
    </div>
  );
};

const ConferenceAdminPortal = () => {
  const [viewMode, setViewMode] = useState("dashboard"); // dashboard | detail
  const [selectedSubmission, setSelectedSubmission] = useState(null);
  const [currentStep, setCurrentStep] = useState(1);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState("pending"); // pending | approved | submitted_to_delphi | changes_requested
  const [showReminderModal, setShowReminderModal] = useState(false);
  const [reminderMessage, setReminderMessage] = useState("");
  const [isSendingEmail, setIsSendingEmail] = useState(false);
  const [isSendingReminder, setIsSendingReminder] = useState(false);

  // Mock submissions data (would come from API)
  // revisionNumber: 1 = first submission (no approval needed), 2+ = client made changes (approval needed for changed fields)
  // changedFields: array of field keys that client modified (only present if revisionNumber > 1)
  const [submissions, setSubmissions] = useState([
    {
      id: "sub-001",
      clientName: "Acme Corporation",
      clientEmail: "amaqsood@blueoceansp.ai",
      clientPhone: "+1 (555) 123-4567",
      submittedAt: "2026-01-08T14:30:00Z",
      lastUpdated: "2026-01-08T14:30:00Z",
      status: "pending",
      progress: 4,
      revisionNumber: 1, // First submission - no approval needed
      changedFields: [], // No changes since it's first submission
      events: [
        {
          id: "event-1",
          date: "January 15, 2026",
          startTime: "9:00 AM",
          endTime: "5:00 PM",
          eventName: "Annual Corporate Strategy Summit",
          eventClassification: "Corporate Meeting",
          functionRoom: "Grand Ballroom A",
          agreedCount: 150,
          guaranteedCount: 140,
          functionRoomRental: "$2,500.00",
          contractedMeal: "lunch",
          formData: {
            roomSetup: "theater,classroom",
            roomSetupNotes: "Need extra chairs near the stage",
            cateringMenuItems: ["buffet_lunch"],
            cateringNotes: "5 vegetarian meals, 3 gluten-free",
            beverageOpenBar: false,
            beverageCashBar: false,
            beverageWineService: false,
            beverageSoftDrinks: true,
            beverageNotes: "Extra coffee stations please",
            avProjector: true,
            avScreen: true,
            avMicrophones: true,
            avVideoConference: true,
            avRecording: false,
            avNotes: "Need 3 wireless mics for panel discussion"
          },
          fieldStatuses: {}
        }
      ]
    },
    {
      id: "sub-002",
      clientName: "TechStart Inc.",
      clientEmail: "meetings@techstart.io",
      clientPhone: "+1 (555) 987-6543",
      submittedAt: "2026-01-07T10:15:00Z",
      lastUpdated: "2026-01-08T09:00:00Z",
      status: "in_review",
      progress: 4,
      revisionNumber: 2, // Client made changes - approval needed
      changedFields: ["roomSetup", "catering", "beverages"], // These fields were modified
      events: [
        {
          id: "event-2",
          date: "January 20, 2026",
          startTime: "10:00 AM",
          endTime: "6:00 PM",
          eventName: "Product Launch Event",
          eventClassification: "Product Launch",
          functionRoom: "Conference Center",
          agreedCount: 200,
          guaranteedCount: 180,
          functionRoomRental: "$3,500.00",
          contractedMeal: "dinner",
          formData: {
            roomSetup: "reception",
            roomSetupNotes: "Stage setup with demo area",
            cateringMenuItems: ["plated_dinner", "cocktail_reception"],
            cateringNotes: "High-end catering, cocktail reception",
            beverageOpenBar: true,
            beverageCashBar: false,
            beverageWineService: true,
            beverageSoftDrinks: true,
            beverageNotes: "Premium bar package",
            avProjector: true,
            avScreen: true,
            avMicrophones: true,
            avVideoConference: false,
            avRecording: true,
            avNotes: "Need large LED screen for product demos"
          },
          fieldStatuses: {
            roomSetup: "approved",
            catering: "change_requested",
            beverages: "approved"
          }
        }
      ]
    },
    {
      id: "sub-003",
      clientName: "Global Finance Ltd",
      clientEmail: "events@globalfinance.com",
      clientPhone: "+1 (555) 456-7890",
      submittedAt: "2026-01-05T16:45:00Z",
      lastUpdated: "2026-01-07T11:30:00Z",
      status: "changes_requested",
      progress: 3,
      revisionNumber: 3, // Third revision - client made more changes
      changedFields: ["cateringNotes", "av"], // Only these fields were modified this time
      events: [
        {
          id: "event-3",
          date: "January 25, 2026",
          startTime: "8:00 AM",
          endTime: "4:00 PM",
          eventName: "Quarterly Board Meeting",
          eventClassification: "Board Meeting",
          functionRoom: "Executive Boardroom",
          agreedCount: 25,
          guaranteedCount: 22,
          functionRoomRental: "$800.00",
          contractedMeal: "lunch",
          formData: {
            roomSetup: "boardroom",
            roomSetupNotes: "",
            cateringMenuItems: ["plated_lunch"],
            cateringNotes: "Executive lunch menu",
            beverageOpenBar: false,
            beverageCashBar: false,
            beverageWineService: false,
            beverageSoftDrinks: true,
            beverageNotes: "",
            avProjector: true,
            avScreen: true,
            avMicrophones: false,
            avVideoConference: true,
            avRecording: false,
            avNotes: "Secure video conference setup required"
          },
          fieldStatuses: {}
        }
      ]
    },
    {
      id: "sub-004",
      clientName: "Wedding Dreams Co.",
      clientEmail: "planner@weddingdreams.com",
      clientPhone: "+1 (555) 321-0987",
      submittedAt: "2026-01-06T09:00:00Z",
      lastUpdated: "2026-01-08T15:00:00Z",
      status: "approved",
      progress: 4,
      revisionNumber: 1, // First submission - approved without changes
      changedFields: [],
      events: [
        {
          id: "event-4",
          date: "February 14, 2026",
          startTime: "4:00 PM",
          endTime: "11:00 PM",
          eventName: "Anderson-Smith Wedding Reception",
          eventClassification: "Wedding",
          functionRoom: "Grand Ballroom A & B",
          agreedCount: 250,
          guaranteedCount: 230,
          functionRoomRental: "$6,000.00",
          contractedMeal: "dinner",
          formData: {
            roomSetup: "banquet",
            roomSetupNotes: "Round tables with white linens, head table for 12",
            cateringMenuItems: ["plated_dinner"],
            cateringNotes: "4-course plated dinner, wedding cake service",
            beverageOpenBar: true,
            beverageCashBar: false,
            beverageWineService: true,
            beverageSoftDrinks: true,
            beverageNotes: "Champagne toast for all guests",
            avProjector: true,
            avScreen: true,
            avMicrophones: true,
            avVideoConference: false,
            avRecording: false,
            avNotes: "DJ booth setup, dance floor lighting"
          },
          fieldStatuses: {
            roomSetup: "approved",
            catering: "approved",
            beverages: "approved",
            av: "approved"
          }
        }
      ]
    },
    {
      id: "sub-005",
      clientName: "Medical Association",
      clientEmail: "conferences@medassoc.org",
      clientPhone: "+1 (555) 654-3210",
      submittedAt: "2026-01-08T08:00:00Z",
      lastUpdated: "2026-01-08T08:00:00Z",
      status: "draft",
      progress: 2,
      revisionNumber: 1, // First submission - still in draft
      changedFields: [],
      events: [
        {
          id: "event-5",
          date: "March 10, 2026",
          startTime: "7:00 AM",
          endTime: "6:00 PM",
          eventName: "Annual Medical Conference",
          eventClassification: "Conference",
          functionRoom: "Convention Hall",
          agreedCount: 500,
          guaranteedCount: 450,
          functionRoomRental: "$12,000.00",
          contractedMeal: "breakfast",
          formData: {
            roomSetup: "theater,classroom",
            roomSetupNotes: "",
            cateringMenuItems: ["hot_breakfast"],
            cateringNotes: "",
            beverageOpenBar: false,
            beverageCashBar: false,
            beverageWineService: false,
            beverageSoftDrinks: true,
            beverageNotes: "",
            avProjector: false,
            avScreen: false,
            avMicrophones: false,
            avVideoConference: false,
            avRecording: false,
            avNotes: ""
          },
          fieldStatuses: {}
        }
      ]
    }
  ]);

  // Room setup options (same as client side)
  const roomSetupOptions = [
    { value: "theater", label: "Theater Style", capacity: "200 max" },
    { value: "classroom", label: "Classroom Style", capacity: "100 max" },
    { value: "banquet", label: "Banquet Rounds", capacity: "150 max" },
    { value: "reception", label: "Reception Style", capacity: "250 max" },
    { value: "boardroom", label: "Boardroom", capacity: "30 max" },
    { value: "ushape", label: "U-Shape", capacity: "40 max" },
    { value: "hollow", label: "Hollow Square", capacity: "50 max" }
  ];

  // Catering menu options (same as client side)
  const cateringMenuOptions = [
    { value: "continental_breakfast", label: "Continental Breakfast", desc: "Pastries, fruit, coffee" },
    { value: "hot_breakfast", label: "Hot Breakfast Buffet", desc: "Eggs, bacon, pancakes" },
    { value: "plated_lunch", label: "Plated Lunch", desc: "3-course served lunch" },
    { value: "buffet_lunch", label: "Lunch Buffet", desc: "Self-service buffet" },
    { value: "boxed_lunch", label: "Boxed Lunch", desc: "Individual packaged meals" },
    { value: "plated_dinner", label: "Plated Dinner", desc: "3-course formal dinner" },
    { value: "buffet_dinner", label: "Dinner Buffet", desc: "Self-service dinner" },
    { value: "cocktail_reception", label: "Cocktail Reception", desc: "Passed hors d'oeuvres" },
    { value: "am_break", label: "AM Break", desc: "Morning coffee & pastries" },
    { value: "pm_break", label: "PM Break", desc: "Afternoon refreshments" },
    { value: "all_day_beverages", label: "All-Day Beverages", desc: "Continuous coffee & tea" }
  ];

  // Meal type labels for badge
  const mealTypeLabels = {
    breakfast: "Breakfast",
    lunch: "Lunch/Meeting",
    dinner: "Dinner"
  };

  // Steps for stepper (same as client side)
  const steps = [
    { id: "overview", title: "Event Overview", stepNumber: 1, description: "Review event details" },
    { id: "details", title: "Event Details", stepNumber: 2, description: "Setup & selections" },
    { id: "review", title: "Review", stepNumber: 3, description: "Confirm all details" },
    { id: "beo", title: "BEO Preview", stepNumber: 4, description: "View & download" }
  ];

  // Filter submissions based on active tab
  const filteredSubmissions = submissions.filter(sub => {
    const matchesSearch = 
      sub.clientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      sub.clientEmail.toLowerCase().includes(searchQuery.toLowerCase()) ||
      sub.events.some(e => e.eventName.toLowerCase().includes(searchQuery.toLowerCase()));
    
    // Map tab to status(es)
    let matchesTab = false;
    if (activeTab === "pending") {
      matchesTab = sub.status === "pending" || sub.status === "in_review" || sub.status === "draft";
    } else if (activeTab === "approved") {
      matchesTab = sub.status === "approved";
    } else if (activeTab === "submitted_to_delphi") {
      matchesTab = sub.status === "submitted_to_delphi";
    } else if (activeTab === "changes_requested") {
      matchesTab = sub.status === "changes_requested";
    }
    
    return matchesSearch && matchesTab;
  });

  // Count submissions per tab
  const tabCounts = {
    pending: submissions.filter(s => s.status === "pending" || s.status === "in_review" || s.status === "draft").length,
    approved: submissions.filter(s => s.status === "approved").length,
    submitted_to_delphi: submissions.filter(s => s.status === "submitted_to_delphi").length,
    changes_requested: submissions.filter(s => s.status === "changes_requested").length
  };

  // Stats calculation
  const stats = {
    total: submissions.length,
    pending: submissions.filter(s => s.status === "pending").length,
    inReview: submissions.filter(s => s.status === "in_review").length,
    changesRequested: submissions.filter(s => s.status === "changes_requested").length,
    approved: submissions.filter(s => s.status === "approved").length
  };

  // Handle viewing a submission
  const handleViewSubmission = (submission) => {
    setSelectedSubmission(submission);
    setCurrentStep(1);
    setViewMode("detail");
  };

  // Handle back to dashboard
  const handleBackToDashboard = () => {
    setViewMode("dashboard");
    setSelectedSubmission(null);
  };

  // Update submission status
  const handleUpdateStatus = (submissionId, newStatus) => {
    setSubmissions(prev => prev.map(sub => 
      sub.id === submissionId 
        ? { ...sub, status: newStatus, lastUpdated: new Date().toISOString() }
        : sub
    ));
    toast.success(`Submission status updated to ${newStatus.replace("_", " ")}`);
  };

  // Update field status
  const handleFieldStatusChange = (eventId, fieldKey, newStatus, comment = "") => {
    if (!selectedSubmission) return;

    setSubmissions(prev => prev.map(sub => {
      if (sub.id !== selectedSubmission.id) return sub;
      
      return {
        ...sub,
        lastUpdated: new Date().toISOString(),
        events: sub.events.map(event => {
          if (event.id !== eventId) return event;
          
          return {
            ...event,
            fieldStatuses: {
              ...event.fieldStatuses,
              [fieldKey]: newStatus
            },
            fieldComments: {
              ...(event.fieldComments || {}),
              [fieldKey]: comment
            }
          };
        })
      };
    }));

    // Update selected submission state
    setSelectedSubmission(prev => ({
      ...prev,
      events: prev.events.map(event => {
        if (event.id !== eventId) return event;
        return {
          ...event,
          fieldStatuses: {
            ...event.fieldStatuses,
            [fieldKey]: newStatus
          },
          fieldComments: {
            ...(event.fieldComments || {}),
            [fieldKey]: comment
          }
        };
      })
    }));

    if (newStatus === "approved") {
      toast.success(`${fieldKey} approved`);
    } else if (newStatus === "rejected") {
      toast.error(`${fieldKey} rejected`);
    } else if (newStatus === "change_requested") {
      toast.info(`Change requested for ${fieldKey}`);
    }
  };

  // Send reminder
  const handleSendReminder = async () => {
    if (!selectedSubmission) return;
    
    setIsSendingReminder(true);
    try {
      const event = selectedSubmission.events[0];
      const linkUrl = `${window.location.origin}/conference/submission/${selectedSubmission.id}`;
      
      // Get list of requested changes if status is changes_requested
      const changesRequested = selectedSubmission.status === "changes_requested" 
        ? Object.entries(event.fieldStatuses || {})
            .filter(([_, status]) => status === "change_requested")
            .map(([field]) => `${field}: ${event.fieldComments?.[field] || "Please review and update"}`)
        : null;

      const response = await sendConfServReminder({
        client_email: selectedSubmission.clientEmail,
        client_name: selectedSubmission.clientName,
        event_name: event.eventName,
        event_date: event.date,
        status: selectedSubmission.status,
        link_url: linkUrl,
        custom_message: reminderMessage || null,
        changes_requested: changesRequested,
      });

      if (response.data.success) {
        toast.success(`Reminder sent to ${selectedSubmission.clientEmail}`);
        setShowReminderModal(false);
        setReminderMessage("");
      } else {
        toast.error(response.data.message || "Failed to send reminder");
      }
    } catch (error) {
      console.error("Error sending reminder:", error);
      toast.error(error.response?.data?.message || "Failed to send reminder. Please try again.");
    } finally {
      setIsSendingReminder(false);
    }
  };

  // Send email with link
  const handleSendEmailWithLink = async () => {
    if (!selectedSubmission) return;
    
    setIsSendingEmail(true);
    try {
      const event = selectedSubmission.events[0];
      const linkUrl = `${window.location.origin}/conference/submission/${selectedSubmission.id}`;

      const response = await sendConfServEmailWithLink({
        client_email: selectedSubmission.clientEmail,
        client_name: selectedSubmission.clientName,
        event_name: event.eventName,
        event_date: event.date,
        link_url: linkUrl,
      });

      if (response.data.success) {
        toast.success(`Email with link sent to ${selectedSubmission.clientEmail}`);
      } else {
        toast.error(response.data.message || "Failed to send email");
      }
    } catch (error) {
      console.error("Error sending email:", error);
      toast.error(error.response?.data?.message || "Failed to send email. Please try again.");
    } finally {
      setIsSendingEmail(false);
    }
  };

  // Format date
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });
  };

  // Get helper functions for form data display
  const getRoomSetupLabel = (roomSetup) => {
    if (!roomSetup) return "Not selected";
    const selectedValues = roomSetup.split(',').filter(Boolean);
    if (selectedValues.length === 0) return "Not selected";
    const labels = selectedValues.map(val => {
      const option = roomSetupOptions.find(o => o.value === val);
      return option ? option.label : val;
    });
    return labels.join(", ");
  };

  const getSelectedCatering = (formData) => {
    const menuItems = formData.cateringMenuItems || [];
    if (menuItems.length === 0) return "No menu items selected";
    const labels = menuItems.map(val => {
      const option = cateringMenuOptions.find(o => o.value === val);
      return option ? option.label : val;
    });
    return labels.join(", ");
  };

  const getContractedMeal = (event) => {
    return mealTypeLabels[event.contractedMeal] || "Not specified";
  };

  const getSelectedBeverages = (formData) => {
    const items = [];
    if (formData.beverageOpenBar) items.push("Open Bar");
    if (formData.beverageCashBar) items.push("Cash Bar");
    if (formData.beverageWineService) items.push("Wine Service");
    if (formData.beverageSoftDrinks) items.push("Soft Drinks");
    return items.length > 0 ? items.join(", ") : "None selected";
  };

  const getSelectedAV = (formData) => {
    const items = [];
    if (formData.avProjector) items.push("Projector");
    if (formData.avScreen) items.push("Screen");
    if (formData.avMicrophones) items.push("Microphones");
    if (formData.avVideoConference) items.push("Video Conference");
    if (formData.avRecording) items.push("Recording");
    return items.length > 0 ? items.join(", ") : "None selected";
  };

  // Render Dashboard View
  const renderDashboard = () => (
    <div className="space-y-4">
      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center">
              <Assignment className="text-gray-600" style={{ fontSize: 20 }} />
            </div>
            <div>
              <p className="text-2xl font-bold text-[#32373F]">{stats.total}</p>
              <p className="text-xs text-gray-500">Total Submissions</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-amber-100 flex items-center justify-center">
              <HourglassEmpty className="text-amber-600" style={{ fontSize: 20 }} />
            </div>
            <div>
              <p className="text-2xl font-bold text-amber-600">{stats.pending}</p>
              <p className="text-xs text-gray-500">Pending Review</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
              <PendingActions className="text-blue-600" style={{ fontSize: 20 }} />
            </div>
            <div>
              <p className="text-2xl font-bold text-blue-600">{stats.inReview}</p>
              <p className="text-xs text-gray-500">In Review</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-orange-100 flex items-center justify-center">
              <Warning className="text-orange-600" style={{ fontSize: 20 }} />
            </div>
            <div>
              <p className="text-2xl font-bold text-orange-600">{stats.changesRequested}</p>
              <p className="text-xs text-gray-500">Changes Requested</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center">
              <Done className="text-green-600" style={{ fontSize: 20 }} />
            </div>
            <div>
              <p className="text-2xl font-bold text-green-600">{stats.approved}</p>
              <p className="text-xs text-gray-500">Approved</p>
            </div>
          </div>
        </div>
      </div>

      {/* Search and Tabs */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-4">
        <div className="flex flex-col md:flex-row gap-3 items-start md:items-center">
          {/* Search */}
          <div className="flex-1 relative w-full md:w-auto">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" style={{ fontSize: 18 }} />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by client name, email, or event name..."
              className="w-full pl-10 pr-4 py-2.5 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#32373F] focus:border-transparent"
            />
          </div>

          {/* Status Tabs */}
          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={() => setActiveTab("pending")}
              className={`px-3 py-2.5 rounded-lg text-xs sm:text-sm font-medium border ${activeTab === 'pending' ? 'bg-[#32373F] text-white border-[#32373F]' : 'bg-white text-[#32373F] hover:bg-gray-50 border-gray-300'}`}
            >
              Pending Review
              <span className={`ml-2 inline-flex items-center justify-center text-xs rounded-full px-2 py-0.5 ${activeTab === 'pending' ? 'bg-white/20 text-white' : 'bg-amber-100 text-amber-700'}`}>{tabCounts.pending}</span>
            </button>
            <button
              onClick={() => setActiveTab("approved")}
              className={`px-3 py-2.5 rounded-lg text-xs sm:text-sm font-medium border ${activeTab === 'approved' ? 'bg-[#32373F] text-white border-[#32373F]' : 'bg-white text-[#32373F] hover:bg-gray-50 border-gray-300'}`}
            >
              Approved
              <span className={`ml-2 inline-flex items-center justify-center text-xs rounded-full px-2 py-0.5 ${activeTab === 'approved' ? 'bg-white/20 text-white' : 'bg-green-100 text-green-700'}`}>{tabCounts.approved}</span>
            </button>
            <button
              onClick={() => setActiveTab("submitted_to_delphi")}
              className={`px-3 py-2.5 rounded-lg text-xs sm:text-sm font-medium border ${activeTab === 'submitted_to_delphi' ? 'bg-[#32373F] text-white border-[#32373F]' : 'bg-white text-[#32373F] hover:bg-gray-50 border-gray-300'}`}
            >
              Submitted to Delphi
              <span className={`ml-2 inline-flex items-center justify-center text-xs rounded-full px-2 py-0.5 ${activeTab === 'submitted_to_delphi' ? 'bg-white/20 text-white' : 'bg-purple-100 text-purple-700'}`}>{tabCounts.submitted_to_delphi}</span>
            </button>
            <button
              onClick={() => setActiveTab("changes_requested")}
              className={`px-3 py-2.5 rounded-lg text-xs sm:text-sm font-medium border ${activeTab === 'changes_requested' ? 'bg-[#32373F] text-white border-[#32373F]' : 'bg-white text-[#32373F] hover:bg-gray-50 border-gray-300'}`}
            >
              Changes Requested
              <span className={`ml-2 inline-flex items-center justify-center text-xs rounded-full px-2 py-0.5 ${activeTab === 'changes_requested' ? 'bg-white/20 text-white' : 'bg-orange-100 text-orange-700'}`}>{tabCounts.changes_requested}</span>
            </button>
          </div>

          {/* Refresh */}
          <button
            onClick={() => toast.info("Refreshing submissions...")}
            className="px-4 py-2.5 bg-gray-100 text-gray-600 rounded-lg hover:bg-gray-200 transition flex items-center gap-2"
          >
            <Refresh style={{ fontSize: 16 }} />
            <span className="text-sm font-medium">Refresh</span>
          </button>
        </div>
      </div>

      {/* Submissions Table */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Client</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Event</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Event Date</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Progress</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Submitted</th>
                <th className="px-4 py-3 text-center text-xs font-semibold text-gray-600 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredSubmissions.map((submission) => (
                <tr key={submission.id} className="hover:bg-gray-50 transition">
                  <td className="px-4 py-3">
                    <div>
                      <p className="text-sm font-semibold text-[#32373F]">{submission.clientName}</p>
                      <p className="text-xs text-gray-500">{submission.clientEmail}</p>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div>
                      <p className="text-sm font-medium text-[#32373F]">{submission.events[0]?.eventName}</p>
                      <p className="text-xs text-gray-500">{submission.events[0]?.functionRoom}</p>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <p className="text-sm text-[#32373F]">{submission.events[0]?.date}</p>
                  </td>
                  <td className="px-4 py-3 w-32">
                    <ProgressIndicator step={submission.progress} />
                  </td>
                  <td className="px-4 py-3">
                    <p className="text-xs text-gray-500">{formatDate(submission.submittedAt)}</p>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-center gap-2">
                      <button
                        onClick={() => handleViewSubmission(submission)}
                        className="flex items-center gap-1.5 px-3 py-1.5 bg-[#32373F] text-white rounded-lg hover:bg-gray-700 transition text-xs font-medium"
                        title="View Details"
                      >
                        <Visibility style={{ fontSize: 14 }} />
                        <span>View</span>
                      </button>
                      <button
                        onClick={() => {
                          setSelectedSubmission(submission);
                          setShowReminderModal(true);
                        }}
                        className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-100 text-blue-600 rounded-lg hover:bg-blue-200 transition text-xs font-medium"
                        title="Send Reminder"
                      >
                        <Send style={{ fontSize: 14 }} />
                        <span>Remind</span>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {filteredSubmissions.length === 0 && (
            <div className="p-8 text-center">
              <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-3">
                <Search className="text-gray-400" style={{ fontSize: 24 }} />
              </div>
              <p className="text-gray-500 text-sm">No submissions found matching your criteria</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  // Render Detail View - Event Overview (Step 1)
  const renderEventOverview = () => {
    if (!selectedSubmission) return null;
    const event = selectedSubmission.events[0];

    return (
      <div className="space-y-3">
        {/* Client Information Card */}
        <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-4">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-8 h-8 rounded-full bg-[#32373F] flex items-center justify-center">
              <Business className="text-white" style={{ fontSize: 16 }} />
            </div>
            <div>
              <h3 className="text-base font-semibold text-[#32373F]">Client Information</h3>
              <p className="text-xs text-gray-500">Contact details for this submission</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="bg-gray-50 rounded-lg p-3 border border-gray-100">
              <div className="flex items-center gap-1.5 mb-1">
                <Person className="text-gray-400" style={{ fontSize: 14 }} />
                <span className="text-xs text-gray-500 font-medium">Client Name</span>
              </div>
              <p className="text-[#32373F] font-semibold text-sm">{selectedSubmission.clientName}</p>
            </div>
            <div className="bg-gray-50 rounded-lg p-3 border border-gray-100">
              <div className="flex items-center gap-1.5 mb-1">
                <Email className="text-gray-400" style={{ fontSize: 14 }} />
                <span className="text-xs text-gray-500 font-medium">Email</span>
              </div>
              <p className="text-[#32373F] font-semibold text-sm">{selectedSubmission.clientEmail}</p>
            </div>
            <div className="bg-gray-50 rounded-lg p-3 border border-gray-100">
              <div className="flex items-center gap-1.5 mb-1">
                <Phone className="text-gray-400" style={{ fontSize: 14 }} />
                <span className="text-xs text-gray-500 font-medium">Phone</span>
              </div>
              <p className="text-[#32373F] font-semibold text-sm">{selectedSubmission.clientPhone}</p>
            </div>
          </div>
        </div>

        {/* Event Information Card */}
        <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-4">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-8 h-8 rounded-full bg-[#32373F] flex items-center justify-center">
              <CalendarMonth className="text-white" style={{ fontSize: 16 }} />
            </div>
            <div>
              <h3 className="text-base font-semibold text-[#32373F]">Event Information</h3>
              <p className="text-xs text-gray-500">Details from the signed contract</p>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            <div className="bg-gray-50 rounded-lg p-3 border border-gray-100">
              <div className="flex items-center gap-1.5 mb-1">
                <CalendarMonth className="text-gray-400" style={{ fontSize: 14 }} />
                <span className="text-xs text-gray-500 font-medium">Event Date</span>
              </div>
              <p className="text-[#32373F] font-semibold text-sm">{event.date}</p>
            </div>

            <div className="bg-gray-50 rounded-lg p-3 border border-gray-100">
              <div className="flex items-center gap-1.5 mb-1">
                <AccessTime className="text-gray-400" style={{ fontSize: 14 }} />
                <span className="text-xs text-gray-500 font-medium">Start Time</span>
              </div>
              <p className="text-[#32373F] font-semibold text-sm">{event.startTime}</p>
            </div>

            <div className="bg-gray-50 rounded-lg p-3 border border-gray-100">
              <div className="flex items-center gap-1.5 mb-1">
                <AccessTime className="text-gray-400" style={{ fontSize: 14 }} />
                <span className="text-xs text-gray-500 font-medium">End Time</span>
              </div>
              <p className="text-[#32373F] font-semibold text-sm">{event.endTime}</p>
            </div>

            <div className="bg-gray-50 rounded-lg p-3 border border-gray-100">
              <div className="flex items-center gap-1.5 mb-1">
                <Person className="text-gray-400" style={{ fontSize: 14 }} />
                <span className="text-xs text-gray-500 font-medium">Event Name</span>
              </div>
              <p className="text-[#32373F] font-semibold text-sm">{event.eventName}</p>
            </div>

            <div className="bg-gray-50 rounded-lg p-3 border border-gray-100">
              <div className="flex items-center gap-1.5 mb-1">
                <Category className="text-gray-400" style={{ fontSize: 14 }} />
                <span className="text-xs text-gray-500 font-medium">Classification</span>
              </div>
              <p className="text-[#32373F] font-semibold text-sm">{event.eventClassification}</p>
            </div>

            <div className="bg-gray-50 rounded-lg p-3 border border-gray-100">
              <div className="flex items-center gap-1.5 mb-1">
                <MeetingRoom className="text-gray-400" style={{ fontSize: 14 }} />
                <span className="text-xs text-gray-500 font-medium">Function Room</span>
              </div>
              <p className="text-[#32373F] font-semibold text-sm">{event.functionRoom}</p>
            </div>

            <div className="bg-gray-50 rounded-lg p-3 border border-gray-100">
              <div className="flex items-center gap-1.5 mb-1">
                <Groups className="text-gray-400" style={{ fontSize: 14 }} />
                <span className="text-xs text-gray-500 font-medium">Agreed Attendance</span>
              </div>
              <p className="text-[#32373F] font-semibold text-sm">{event.agreedCount} guests</p>
            </div>

            <div className="bg-gray-50 rounded-lg p-3 border border-gray-100">
              <div className="flex items-center gap-1.5 mb-1">
                <CheckCircle className="text-gray-400" style={{ fontSize: 14 }} />
                <span className="text-xs text-gray-500 font-medium">Guaranteed</span>
              </div>
              <p className="text-[#32373F] font-semibold text-sm">{event.guaranteedCount} guests</p>
            </div>

            <div className="bg-gray-50 rounded-lg p-3 border border-gray-100">
              <div className="flex items-center gap-1.5 mb-1">
                <AttachMoney className="text-gray-400" style={{ fontSize: 14 }} />
                <span className="text-xs text-gray-500 font-medium">Room Rental</span>
              </div>
              <p className="text-[#32373F] font-semibold text-sm">{event.functionRoomRental}</p>
            </div>
          </div>
        </div>

        {/* Submission Info */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 flex items-start gap-2">
          <div className="w-6 h-6 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
            <History className="text-blue-600" style={{ fontSize: 14 }} />
          </div>
          <div>
            <h4 className="text-xs font-semibold text-blue-800">Submission History</h4>
            <p className="text-xs text-blue-700 mt-0.5">
              Submitted: {formatDate(selectedSubmission.submittedAt)} | Last Updated: {formatDate(selectedSubmission.lastUpdated)}
            </p>
          </div>
        </div>
      </div>
    );
  };

  // Render Detail View - Event Details with Field-Level Review (Step 2)
  const renderEventDetailsReview = () => {
    if (!selectedSubmission) return null;
    const event = selectedSubmission.events[0];
    const formData = event.formData;
    const fieldStatuses = event.fieldStatuses || {};
    const fieldComments = event.fieldComments || {};
    const changedFields = selectedSubmission.changedFields || [];
    const revisionNumber = selectedSubmission.revisionNumber || 1;
    const hasChanges = revisionNumber > 1 && changedFields.length > 0;

    // Helper to check if a field was changed
    const isFieldChanged = (fieldKey) => changedFields.includes(fieldKey);

    return (
      <div className="space-y-4">
        {/* Info Banner - Different message based on whether there are changes */}
        {hasChanges ? (
          <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 flex items-start gap-2">
            <div className="w-6 h-6 rounded-full bg-amber-100 flex items-center justify-center flex-shrink-0">
              <Warning className="text-amber-600" style={{ fontSize: 14 }} />
            </div>
            <div>
              <h4 className="text-xs font-semibold text-amber-800">Client Made Changes (Revision {revisionNumber})</h4>
              <p className="text-xs text-amber-700 mt-0.5">
                Fields marked as <span className="font-semibold">MODIFIED</span> require your approval. Other fields remain unchanged.
              </p>
            </div>
          </div>
        ) : (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 flex items-start gap-2">
            <div className="w-6 h-6 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
              <CheckCircle className="text-blue-600" style={{ fontSize: 14 }} />
            </div>
            <div>
              <h4 className="text-xs font-semibold text-blue-800">Initial Submission</h4>
              <p className="text-xs text-blue-700 mt-0.5">
                This is the client's first submission. No approval required - review the details and proceed to submit to Delphi.
              </p>
            </div>
          </div>
        )}

        {/* Row 1: Room Setup & Catering side by side */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Room Setup Review */}
          <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-4 flex flex-col">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-8 h-8 rounded-full bg-[#32373F] flex items-center justify-center">
                <EventSeat className="text-white" style={{ fontSize: 16 }} />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-[#32373F]">Room Setup</h3>
                <p className="text-xs text-gray-500">Client's room configuration selections</p>
              </div>
            </div>

            <div className="space-y-3 flex-1">
              <FieldReviewCard
                fieldName="Setup Style(s)"
                fieldValue={getRoomSetupLabel(formData.roomSetup)}
                fieldStatus={fieldStatuses.roomSetup}
                comment={fieldComments.roomSetup}
                icon={EventSeat}
                isChanged={isFieldChanged("roomSetup")}
                onApprove={() => handleFieldStatusChange(event.id, "roomSetup", "approved")}
                onReject={() => handleFieldStatusChange(event.id, "roomSetup", "rejected")}
                onRequestChange={(comment) => handleFieldStatusChange(event.id, "roomSetup", "change_requested", comment)}
              />

              {formData.roomSetupNotes && (
                <FieldReviewCard
                  fieldName="Setup Notes"
                  fieldValue={formData.roomSetupNotes}
                  fieldStatus={fieldStatuses.roomSetupNotes}
                  comment={fieldComments.roomSetupNotes}
                  icon={Description}
                  isChanged={isFieldChanged("roomSetupNotes")}
                  onApprove={() => handleFieldStatusChange(event.id, "roomSetupNotes", "approved")}
                  onReject={() => handleFieldStatusChange(event.id, "roomSetupNotes", "rejected")}
                  onRequestChange={(comment) => handleFieldStatusChange(event.id, "roomSetupNotes", "change_requested", comment)}
                />
              )}
            </div>
          </div>

          {/* Catering Review */}
          <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-4 flex flex-col">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-8 h-8 rounded-full bg-[#32373F] flex items-center justify-center">
                <Restaurant className="text-white" style={{ fontSize: 16 }} />
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="text-sm font-semibold text-[#32373F]">Catering Selections</h3>
                  {/* Contracted meal type as badge */}
                  {event.contractedMeal && (
                    <span className="px-2 py-0.5 bg-green-100 text-green-700 text-[10px] font-semibold rounded-full">
                      {mealTypeLabels[event.contractedMeal]}
                    </span>
                  )}
                </div>
                <p className="text-xs text-gray-500">Client's menu item selections</p>
              </div>
            </div>

            <div className="space-y-3 flex-1">
              <FieldReviewCard
                fieldName="Menu Items"
                fieldValue={getSelectedCatering(formData)}
                fieldStatus={fieldStatuses.catering}
                comment={fieldComments.catering}
                icon={Restaurant}
                isChanged={isFieldChanged("catering")}
                onApprove={() => handleFieldStatusChange(event.id, "catering", "approved")}
                onReject={() => handleFieldStatusChange(event.id, "catering", "rejected")}
                onRequestChange={(comment) => handleFieldStatusChange(event.id, "catering", "change_requested", comment)}
              />

              {formData.cateringNotes && (
                <FieldReviewCard
                  fieldName="Dietary Requirements & Notes"
                  fieldValue={formData.cateringNotes}
                  fieldStatus={fieldStatuses.cateringNotes}
                  comment={fieldComments.cateringNotes}
                  icon={Description}
                  isChanged={isFieldChanged("cateringNotes")}
                  onApprove={() => handleFieldStatusChange(event.id, "cateringNotes", "approved")}
                  onReject={() => handleFieldStatusChange(event.id, "cateringNotes", "rejected")}
                  onRequestChange={(comment) => handleFieldStatusChange(event.id, "cateringNotes", "change_requested", comment)}
                />
              )}
            </div>
          </div>
        </div>

        {/* Row 2: Beverage & Audio Visual side by side */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Beverage Review */}
          <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-4 flex flex-col">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-8 h-8 rounded-full bg-[#32373F] flex items-center justify-center">
                <LocalBar className="text-white" style={{ fontSize: 16 }} />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-[#32373F]">Beverage / Bar Selections</h3>
                <p className="text-xs text-gray-500">Client's beverage service options</p>
              </div>
            </div>

            <div className="space-y-3 flex-1">
              <FieldReviewCard
                fieldName="Beverage Services"
                fieldValue={getSelectedBeverages(formData)}
                fieldStatus={fieldStatuses.beverages}
                comment={fieldComments.beverages}
                icon={LocalBar}
                isChanged={isFieldChanged("beverages")}
                onApprove={() => handleFieldStatusChange(event.id, "beverages", "approved")}
                onReject={() => handleFieldStatusChange(event.id, "beverages", "rejected")}
                onRequestChange={(comment) => handleFieldStatusChange(event.id, "beverages", "change_requested", comment)}
              />

              {formData.beverageNotes && (
                <FieldReviewCard
                  fieldName="Beverage Notes"
                  fieldValue={formData.beverageNotes}
                  fieldStatus={fieldStatuses.beverageNotes}
                  comment={fieldComments.beverageNotes}
                  icon={Description}
                  isChanged={isFieldChanged("beverageNotes")}
                  onApprove={() => handleFieldStatusChange(event.id, "beverageNotes", "approved")}
                  onReject={() => handleFieldStatusChange(event.id, "beverageNotes", "rejected")}
                  onRequestChange={(comment) => handleFieldStatusChange(event.id, "beverageNotes", "change_requested", comment)}
                />
              )}
            </div>
          </div>

          {/* Audio Visual Review */}
          <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-4 flex flex-col">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-8 h-8 rounded-full bg-[#32373F] flex items-center justify-center">
                <SpeakerGroup className="text-white" style={{ fontSize: 16 }} />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-[#32373F]">Audio Visual Equipment</h3>
                <p className="text-xs text-gray-500">Client's AV requirements</p>
              </div>
            </div>

            <div className="space-y-3 flex-1">
              <FieldReviewCard
                fieldName="Equipment"
                fieldValue={getSelectedAV(formData)}
                fieldStatus={fieldStatuses.av}
                comment={fieldComments.av}
                icon={SpeakerGroup}
                isChanged={isFieldChanged("av")}
                onApprove={() => handleFieldStatusChange(event.id, "av", "approved")}
                onReject={() => handleFieldStatusChange(event.id, "av", "rejected")}
                onRequestChange={(comment) => handleFieldStatusChange(event.id, "av", "change_requested", comment)}
              />

              {formData.avNotes && (
                <FieldReviewCard
                  fieldName="AV Notes"
                  fieldValue={formData.avNotes}
                  fieldStatus={fieldStatuses.avNotes}
                  comment={fieldComments.avNotes}
                  icon={Description}
                  isChanged={isFieldChanged("avNotes")}
                  onApprove={() => handleFieldStatusChange(event.id, "avNotes", "approved")}
                  onReject={() => handleFieldStatusChange(event.id, "avNotes", "rejected")}
                  onRequestChange={(comment) => handleFieldStatusChange(event.id, "avNotes", "change_requested", comment)}
                />
              )}
            </div>
          </div>
        </div>
      </div>
    );
  };

  // Render Detail View - Review Summary (Step 3)
  const renderReviewSummary = () => {
    if (!selectedSubmission) return null;
    const event = selectedSubmission.events[0];
    const formData = event.formData;
    const fieldStatuses = event.fieldStatuses || {};

    // Calculate review progress
    const allFields = ["roomSetup", "catering", "beverages", "av"];
    const reviewedFields = allFields.filter(f => fieldStatuses[f] && fieldStatuses[f] !== "pending");
    const approvedFields = allFields.filter(f => fieldStatuses[f] === "approved");
    const changesRequested = allFields.filter(f => fieldStatuses[f] === "change_requested");
    const rejectedFields = allFields.filter(f => fieldStatuses[f] === "rejected");

    return (
      <div className="space-y-3">
        {/* Event Overview Summary */}
        <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-4">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-full bg-green-100 flex items-center justify-center">
                <CheckCircle className="text-green-600" style={{ fontSize: 14 }} />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-[#32373F]">Event Overview</h3>
                <p className="text-xs text-gray-500">Contract details</p>
              </div>
            </div>
            <button
              onClick={() => setCurrentStep(1)}
              className="text-xs text-[#32373F] hover:underline font-medium"
            >
              View
            </button>
          </div>

          <div className="grid grid-cols-3 md:grid-cols-6 gap-3">
            <div>
              <p className="text-xs text-gray-500">Event Name</p>
              <p className="text-xs font-medium text-[#32373F]">{event.eventName}</p>
            </div>
            <div>
              <p className="text-xs text-gray-500">Date</p>
              <p className="text-xs font-medium text-[#32373F]">{event.date}</p>
            </div>
            <div>
              <p className="text-xs text-gray-500">Time</p>
              <p className="text-xs font-medium text-[#32373F]">{event.startTime} - {event.endTime}</p>
            </div>
            <div>
              <p className="text-xs text-gray-500">Function Room</p>
              <p className="text-xs font-medium text-[#32373F]">{event.functionRoom}</p>
            </div>
            <div>
              <p className="text-xs text-gray-500">Guaranteed</p>
              <p className="text-xs font-medium text-[#32373F]">{event.guaranteedCount} guests</p>
            </div>
            <div>
              <p className="text-xs text-gray-500">Room Rental</p>
              <p className="text-xs font-medium text-[#32373F]">{event.functionRoomRental}</p>
            </div>
          </div>
        </div>

        {/* Event Details Summary */}
        <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-4">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-full bg-blue-100 flex items-center justify-center">
                <Edit className="text-blue-600" style={{ fontSize: 14 }} />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-[#32373F]">Event Details Review</h3>
                <p className="text-xs text-gray-500">Your review decisions</p>
              </div>
            </div>
            <button
              onClick={() => setCurrentStep(2)}
              className="text-xs text-[#32373F] hover:underline font-medium"
            >
              Edit Review
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div className={`rounded-lg p-3 border ${
              fieldStatuses.roomSetup === "approved" ? "bg-green-50 border-green-200" :
              fieldStatuses.roomSetup === "change_requested" ? "bg-orange-50 border-orange-200" :
              fieldStatuses.roomSetup === "rejected" ? "bg-red-50 border-red-200" :
              "bg-gray-50 border-gray-100"
            }`}>
              <div className="flex items-center justify-between mb-1">
                <div className="flex items-center gap-1.5">
                  <EventSeat className="text-gray-400" style={{ fontSize: 14 }} />
                  <p className="text-xs text-gray-500">Room Setup</p>
                </div>
                {fieldStatuses.roomSetup && (
                  <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded ${
                    fieldStatuses.roomSetup === "approved" ? "bg-green-100 text-green-700" :
                    fieldStatuses.roomSetup === "change_requested" ? "bg-orange-100 text-orange-700" :
                    fieldStatuses.roomSetup === "rejected" ? "bg-red-100 text-red-700" :
                    "bg-gray-100 text-gray-600"
                  }`}>
                    {fieldStatuses.roomSetup?.replace("_", " ")}
                  </span>
                )}
              </div>
              <p className="text-xs font-medium text-[#32373F]">{getRoomSetupLabel(formData.roomSetup)}</p>
            </div>

            <div className={`rounded-lg p-3 border ${
              fieldStatuses.catering === "approved" ? "bg-green-50 border-green-200" :
              fieldStatuses.catering === "change_requested" ? "bg-orange-50 border-orange-200" :
              fieldStatuses.catering === "rejected" ? "bg-red-50 border-red-200" :
              "bg-gray-50 border-gray-100"
            }`}>
              <div className="flex items-center justify-between mb-1">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <Restaurant className="text-gray-400" style={{ fontSize: 14 }} />
                  <p className="text-xs text-gray-500">Catering</p>
                  {event.contractedMeal && (
                    <span className="px-1.5 py-0.5 bg-green-100 text-green-700 text-[9px] font-semibold rounded">
                      {mealTypeLabels[event.contractedMeal]}
                    </span>
                  )}
                </div>
                {fieldStatuses.catering && (
                  <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded ${
                    fieldStatuses.catering === "approved" ? "bg-green-100 text-green-700" :
                    fieldStatuses.catering === "change_requested" ? "bg-orange-100 text-orange-700" :
                    fieldStatuses.catering === "rejected" ? "bg-red-100 text-red-700" :
                    "bg-gray-100 text-gray-600"
                  }`}>
                    {fieldStatuses.catering?.replace("_", " ")}
                  </span>
                )}
              </div>
              <p className="text-xs font-medium text-[#32373F]">{getSelectedCatering(formData)}</p>
            </div>

            <div className={`rounded-lg p-3 border ${
              fieldStatuses.beverages === "approved" ? "bg-green-50 border-green-200" :
              fieldStatuses.beverages === "change_requested" ? "bg-orange-50 border-orange-200" :
              fieldStatuses.beverages === "rejected" ? "bg-red-50 border-red-200" :
              "bg-gray-50 border-gray-100"
            }`}>
              <div className="flex items-center justify-between mb-1">
                <div className="flex items-center gap-1.5">
                  <LocalBar className="text-gray-400" style={{ fontSize: 14 }} />
                  <p className="text-xs text-gray-500">Beverages</p>
                </div>
                {fieldStatuses.beverages && (
                  <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded ${
                    fieldStatuses.beverages === "approved" ? "bg-green-100 text-green-700" :
                    fieldStatuses.beverages === "change_requested" ? "bg-orange-100 text-orange-700" :
                    fieldStatuses.beverages === "rejected" ? "bg-red-100 text-red-700" :
                    "bg-gray-100 text-gray-600"
                  }`}>
                    {fieldStatuses.beverages?.replace("_", " ")}
                  </span>
                )}
              </div>
              <p className="text-xs font-medium text-[#32373F]">{getSelectedBeverages(formData)}</p>
            </div>

            <div className={`rounded-lg p-3 border ${
              fieldStatuses.av === "approved" ? "bg-green-50 border-green-200" :
              fieldStatuses.av === "change_requested" ? "bg-orange-50 border-orange-200" :
              fieldStatuses.av === "rejected" ? "bg-red-50 border-red-200" :
              "bg-gray-50 border-gray-100"
            }`}>
              <div className="flex items-center justify-between mb-1">
                <div className="flex items-center gap-1.5">
                  <SpeakerGroup className="text-gray-400" style={{ fontSize: 14 }} />
                  <p className="text-xs text-gray-500">Audio Visual</p>
                </div>
                {fieldStatuses.av && (
                  <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded ${
                    fieldStatuses.av === "approved" ? "bg-green-100 text-green-700" :
                    fieldStatuses.av === "change_requested" ? "bg-orange-100 text-orange-700" :
                    fieldStatuses.av === "rejected" ? "bg-red-100 text-red-700" :
                    "bg-gray-100 text-gray-600"
                  }`}>
                    {fieldStatuses.av?.replace("_", " ")}
                  </span>
                )}
              </div>
              <p className="text-xs font-medium text-[#32373F]">{getSelectedAV(formData)}</p>
            </div>
          </div>
        </div>
      </div>
    );
  };

  // Render Detail View - BEO Preview (Step 4)
  const renderBEOPreview = () => {
    if (!selectedSubmission) return null;
    const event = selectedSubmission.events[0];
    const formData = event.formData;

    return (
      <div className="space-y-3">
        {/* BEO Document Preview */}
        <div className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden">
          {/* BEO Header */}
          <div className="bg-[#32373F] text-white p-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold">Banquet Event Order</h2>
                <p className="text-gray-300 text-xs">BEO #{selectedSubmission.id.replace("sub-", "2026-")}</p>
              </div>
              <div className="text-right">
                <p className="text-xs text-gray-300">Status</p>
                <StatusBadge status={selectedSubmission.status} />
              </div>
            </div>
          </div>

          {/* BEO Content */}
          <div className="p-4 space-y-4">
            {/* Client Details */}
            <div className="border-b border-gray-200 pb-3">
              <h3 className="text-sm font-semibold text-[#32373F] mb-2 flex items-center gap-1.5">
                <Business className="text-gray-400" style={{ fontSize: 14 }} />
                Client Information
              </h3>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3 text-xs">
                <div>
                  <p className="text-gray-500">Client Name</p>
                  <p className="font-medium text-[#32373F]">{selectedSubmission.clientName}</p>
                </div>
                <div>
                  <p className="text-gray-500">Email</p>
                  <p className="font-medium text-[#32373F]">{selectedSubmission.clientEmail}</p>
                </div>
                <div>
                  <p className="text-gray-500">Phone</p>
                  <p className="font-medium text-[#32373F]">{selectedSubmission.clientPhone}</p>
                </div>
              </div>
            </div>

            {/* Event Details Section */}
            <div className="border-b border-gray-200 pb-3">
              <h3 className="text-sm font-semibold text-[#32373F] mb-2 flex items-center gap-1.5">
                <CalendarMonth className="text-gray-400" style={{ fontSize: 14 }} />
                Event Details
              </h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
                <div>
                  <p className="text-gray-500">Event Name</p>
                  <p className="font-medium text-[#32373F]">{event.eventName}</p>
                </div>
                <div>
                  <p className="text-gray-500">Date</p>
                  <p className="font-medium text-[#32373F]">{event.date}</p>
                </div>
                <div>
                  <p className="text-gray-500">Time</p>
                  <p className="font-medium text-[#32373F]">{event.startTime} - {event.endTime}</p>
                </div>
                <div>
                  <p className="text-gray-500">Classification</p>
                  <p className="font-medium text-[#32373F]">{event.eventClassification}</p>
                </div>
              </div>
            </div>

            {/* Room Details Section */}
            <div className="border-b border-gray-200 pb-3">
              <h3 className="text-sm font-semibold text-[#32373F] mb-2 flex items-center gap-1.5">
                <MeetingRoom className="text-gray-400" style={{ fontSize: 14 }} />
                Room Details
              </h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
                <div>
                  <p className="text-gray-500">Function Room</p>
                  <p className="font-medium text-[#32373F]">{event.functionRoom}</p>
                </div>
                <div>
                  <p className="text-gray-500">Setup Style(s)</p>
                  <p className="font-medium text-[#32373F]">{getRoomSetupLabel(formData.roomSetup)}</p>
                </div>
                <div>
                  <p className="text-gray-500">Guaranteed</p>
                  <p className="font-medium text-[#32373F]">{event.guaranteedCount} guests</p>
                </div>
                <div>
                  <p className="text-gray-500">Room Rental</p>
                  <p className="font-medium text-[#32373F]">{event.functionRoomRental}</p>
                </div>
              </div>
              {formData.roomSetupNotes && (
                <div className="mt-2 bg-gray-50 rounded p-2">
                  <p className="text-xs text-gray-500">Setup Notes:</p>
                  <p className="text-xs text-[#32373F]">{formData.roomSetupNotes}</p>
                </div>
              )}
            </div>

            {/* Catering Section */}
            <div className="border-b border-gray-200 pb-3">
              <div className="flex items-center gap-2 mb-2">
                <h3 className="text-sm font-semibold text-[#32373F] flex items-center gap-1.5">
                  <Restaurant className="text-gray-400" style={{ fontSize: 14 }} />
                  Catering
                </h3>
                {/* Contracted meal type as badge */}
                {event.contractedMeal && (
                  <span className="px-2 py-0.5 bg-gray-200 text-gray-700 rounded-full text-[10px] font-semibold">
                    {mealTypeLabels[event.contractedMeal]}
                  </span>
                )}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {(formData.cateringMenuItems || []).map(item => {
                  const option = cateringMenuOptions.find(o => o.value === item);
                  return (
                    <span key={item} className="px-2 py-0.5 bg-green-100 text-green-700 rounded-full text-xs font-medium">
                      {option ? option.label : item}
                    </span>
                  );
                })}
                {(!formData.cateringMenuItems || formData.cateringMenuItems.length === 0) && (
                  <span className="text-xs text-gray-500">No menu items selected</span>
                )}
              </div>
              {formData.cateringNotes && (
                <div className="mt-2 bg-gray-50 rounded p-2">
                  <p className="text-xs text-gray-500">Dietary Notes:</p>
                  <p className="text-xs text-[#32373F]">{formData.cateringNotes}</p>
                </div>
              )}
            </div>

            {/* Beverage Section */}
            <div className="border-b border-gray-200 pb-3">
              <h3 className="text-sm font-semibold text-[#32373F] mb-2 flex items-center gap-1.5">
                <LocalBar className="text-gray-400" style={{ fontSize: 14 }} />
                Beverage Service
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {formData.beverageOpenBar && (
                  <span className="px-2 py-0.5 bg-blue-100 text-blue-700 rounded-full text-xs font-medium">Open Bar</span>
                )}
                {formData.beverageCashBar && (
                  <span className="px-2 py-0.5 bg-blue-100 text-blue-700 rounded-full text-xs font-medium">Cash Bar</span>
                )}
                {formData.beverageWineService && (
                  <span className="px-2 py-0.5 bg-blue-100 text-blue-700 rounded-full text-xs font-medium">Wine Service</span>
                )}
                {formData.beverageSoftDrinks && (
                  <span className="px-2 py-0.5 bg-blue-100 text-blue-700 rounded-full text-xs font-medium">Soft Drinks</span>
                )}
                {!formData.beverageOpenBar && !formData.beverageCashBar && !formData.beverageWineService && !formData.beverageSoftDrinks && (
                  <span className="text-xs text-gray-500">No beverage service selected</span>
                )}
              </div>
              {formData.beverageNotes && (
                <div className="mt-2 bg-gray-50 rounded p-2">
                  <p className="text-xs text-gray-500">Beverage Notes:</p>
                  <p className="text-xs text-[#32373F]">{formData.beverageNotes}</p>
                </div>
              )}
            </div>

            {/* Audio Visual Section */}
            <div>
              <h3 className="text-sm font-semibold text-[#32373F] mb-2 flex items-center gap-1.5">
                <SpeakerGroup className="text-gray-400" style={{ fontSize: 14 }} />
                Audio Visual Equipment
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {formData.avProjector && (
                  <span className="px-2 py-0.5 bg-purple-100 text-purple-700 rounded-full text-xs font-medium">Projector</span>
                )}
                {formData.avScreen && (
                  <span className="px-2 py-0.5 bg-purple-100 text-purple-700 rounded-full text-xs font-medium">Screen</span>
                )}
                {formData.avMicrophones && (
                  <span className="px-2 py-0.5 bg-purple-100 text-purple-700 rounded-full text-xs font-medium">Microphones</span>
                )}
                {formData.avVideoConference && (
                  <span className="px-2 py-0.5 bg-purple-100 text-purple-700 rounded-full text-xs font-medium">Video Conference</span>
                )}
                {formData.avRecording && (
                  <span className="px-2 py-0.5 bg-purple-100 text-purple-700 rounded-full text-xs font-medium">Recording</span>
                )}
                {!formData.avProjector && !formData.avScreen && !formData.avMicrophones && !formData.avVideoConference && !formData.avRecording && (
                  <span className="text-xs text-gray-500">No AV equipment selected</span>
                )}
              </div>
              {formData.avNotes && (
                <div className="mt-2 bg-gray-50 rounded p-2">
                  <p className="text-xs text-gray-500">AV Notes:</p>
                  <p className="text-xs text-[#32373F]">{formData.avNotes}</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-3">
          <div className="flex flex-col sm:flex-row gap-2">
            <button
              onClick={() => {
                handleUpdateStatus(selectedSubmission.id, "approved");
                toast.success("BEO approved!");
              }}
              className="flex-1 flex items-center justify-center gap-1.5 px-4 py-2.5 bg-[#32373F] text-white rounded-lg hover:bg-gray-700 transition text-sm font-medium"
            >
              <Check style={{ fontSize: 16 }} />
              Approve
            </button>
            <button
              onClick={() => toast.info("Opening print preview...")}
              className="flex-1 flex items-center justify-center gap-1.5 px-4 py-2.5 bg-gray-100 text-[#32373F] rounded-lg hover:bg-gray-200 transition text-sm font-medium"
            >
              <Print style={{ fontSize: 16 }} />
              Print BEO
            </button>
            <button
              onClick={() => {
                handleUpdateStatus(selectedSubmission.id, "submitted_to_delphi");
                toast.success("BEO submitted to Delphi!");
              }}
              className="flex-1 flex items-center justify-center gap-1.5 px-4 py-2.5 bg-green-600 text-white rounded-lg hover:bg-green-700 transition text-sm font-medium"
            >
              <Send style={{ fontSize: 16 }} />
              Submit BEO to Delphi
            </button>
          </div>
        </div>
      </div>
    );
  };

  // Render current step content
  const renderCurrentStep = () => {
    switch (currentStep) {
      case 1:
        return renderEventOverview();
      case 2:
        return renderEventDetailsReview();
      case 3:
        return renderReviewSummary();
      case 4:
        return renderBEOPreview();
      default:
        return null;
    }
  };

  // Render Detail View
  const renderDetailView = () => {
    if (!selectedSubmission) return null;

    return (
      <div className="space-y-4">
        {/* Detail Header */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <button
                onClick={handleBackToDashboard}
                className="p-2 bg-gray-100 text-gray-600 rounded-lg hover:bg-gray-200 transition"
              >
                <ArrowBack style={{ fontSize: 18 }} />
              </button>
              <div>
                <h2 className="text-lg font-bold text-[#32373F]">{selectedSubmission.clientName}</h2>
                <p className="text-sm text-gray-500">{selectedSubmission.events[0]?.eventName}</p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <StatusBadge status={selectedSubmission.status} />
              <button
                onClick={() => setShowReminderModal(true)}
                className="flex items-center gap-1.5 px-3 py-2 bg-blue-100 text-blue-600 rounded-lg hover:bg-blue-200 transition text-sm font-medium"
                title="Send Reminder"
              >
                <Notifications style={{ fontSize: 16 }} />
                <span>Send Reminder</span>
              </button>
              <button
                onClick={handleSendEmailWithLink}
                disabled={isSendingEmail}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-lg transition text-sm font-medium ${
                  isSendingEmail 
                    ? "bg-gray-100 text-gray-400 cursor-not-allowed" 
                    : "bg-green-100 text-green-600 hover:bg-green-200"
                }`}
                title="Send Email with Link"
              >
                <Send style={{ fontSize: 16 }} className={isSendingEmail ? "animate-pulse" : ""} />
                <span>{isSendingEmail ? "Sending..." : "Send Email with Link"}</span>
              </button>
              <button
                className="p-2 bg-gray-100 text-gray-600 rounded-lg hover:bg-gray-200 transition"
                title="More Options"
              >
                <MoreVert style={{ fontSize: 18 }} />
              </button>
            </div>
          </div>
        </div>

        {/* Stepper */}
        <div className="sticky top-16 z-40 backdrop-blur-sm bg-gray-50/95 rounded-lg">
          <ConferenceStepper
            steps={steps}
            currentStep={currentStep}
            onStepClick={(step) => setCurrentStep(step)}
          />
        </div>

        {/* Current Step Content */}
        <div className="py-2">
          {renderCurrentStep()}
        </div>

        {/* Navigation Buttons */}
        <div className="flex justify-between items-center py-4 sticky bottom-0 bg-gray-50/95 backdrop-blur-sm border-t border-gray-200/50">
          <button
            onClick={() => setCurrentStep(prev => Math.max(1, prev - 1))}
            disabled={currentStep === 1}
            className={`px-5 py-2.5 rounded-lg font-medium transition ${
              currentStep === 1
                ? "bg-gray-100 text-gray-400 cursor-not-allowed"
                : "bg-gray-200 text-[#32373F] hover:bg-gray-300"
            }`}
          >
            Back
          </button>

          {currentStep < 4 && (
            <button
              onClick={() => setCurrentStep(prev => Math.min(4, prev + 1))}
              className="px-5 py-2.5 bg-[#32373F] text-white rounded-lg hover:bg-gray-800 transition font-medium"
            >
              {currentStep === 3 ? "View BEO" : "Continue"}
            </button>
          )}
        </div>
      </div>
    );
  };

  // Reminder Modal
  const renderReminderModal = () => {
    if (!showReminderModal || !selectedSubmission) return null;

    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-xl shadow-xl max-w-md w-full">
          <div className="p-4 border-b border-gray-200 flex items-center justify-between">
            <h3 className="text-lg font-semibold text-[#32373F]">Send Reminder</h3>
            <button
              onClick={() => setShowReminderModal(false)}
              className="p-1 hover:bg-gray-100 rounded-lg transition"
            >
              <Close style={{ fontSize: 20 }} />
            </button>
          </div>

          <div className="p-4 space-y-4">
            <div>
              <p className="text-sm text-gray-600">
                Send a reminder to <span className="font-semibold">{selectedSubmission.clientName}</span> at{" "}
                <span className="font-semibold">{selectedSubmission.clientEmail}</span>
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Message (optional)</label>
              <textarea
                value={reminderMessage}
                onChange={(e) => setReminderMessage(e.target.value)}
                placeholder="Add a personalized message to the reminder email..."
                className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#32373F] focus:border-transparent resize-none"
                rows={4}
              />
            </div>

            <div className="bg-gray-50 rounded-lg p-3">
              <p className="text-xs text-gray-500">
                The reminder will include:
              </p>
              <ul className="text-xs text-gray-600 mt-1 space-y-0.5">
                <li>• Event name and date</li>
                <li>• Current submission status</li>
                <li>• Link to complete/update submission</li>
                {selectedSubmission.status === "changes_requested" && (
                  <li>• List of requested changes</li>
                )}
              </ul>
            </div>
          </div>

          <div className="p-4 border-t border-gray-200 flex gap-2 justify-end">
            <button
              onClick={() => setShowReminderModal(false)}
              disabled={isSendingReminder}
              className="px-4 py-2 bg-gray-100 text-gray-600 rounded-lg hover:bg-gray-200 transition text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Cancel
            </button>
            <button
              onClick={handleSendReminder}
              disabled={isSendingReminder}
              className={`px-4 py-2 rounded-lg transition text-sm font-medium flex items-center gap-2 ${
                isSendingReminder 
                  ? "bg-blue-400 text-white cursor-not-allowed" 
                  : "bg-blue-600 text-white hover:bg-blue-700"
              }`}
            >
              <Send style={{ fontSize: 16 }} className={isSendingReminder ? "animate-pulse" : ""} />
              {isSendingReminder ? "Sending..." : "Send Reminder"}
            </button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <>
      <div className="flex">
        <div className="flex-1 flex flex-col bg-gray-50 min-h-screen">
          <Navbar />
          <main className="mt-16 w-full px-4 sm:px-6 lg:px-8">
            <div className="max-w-[1400px] mx-auto">
              {/* Header */}
              <div className="pt-2 pb-1">
                <PageHeader
                  title="Conference Services Admin"
                  description="Review and manage client BEO submissions"
                  backTo="/home"
                  backText="Back"
                />
              </div>

              {/* Main Content */}
              <div className="mt-4 pb-8">
                {viewMode === "dashboard" ? renderDashboard() : renderDetailView()}
              </div>
            </div>
          </main>
        </div>
      </div>
      <Footer />
      {renderReminderModal()}
    </>
  );
};

export default ConferenceAdminPortal;

