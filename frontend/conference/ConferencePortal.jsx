import React, { useState, useRef, useEffect } from "react";
import Navbar from "../../components/navbar";
import Footer from "../../components/footer";
import PageHeader from "../../components/PageHeader";
import ConferenceStepper from "../../components/ConferenceStepper";
import { toast } from "react-toastify";
import { 
  CalendarMonth, 
  AccessTime, 
  Person, 
  Category, 
  MeetingRoom, 
  Groups, 
  AttachMoney,
  CloudUpload,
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
  Event
} from "@mui/icons-material";

// Multi-select Dropdown Component
const MultiSelectDropdown = ({ label, options, selectedValues, onChange, placeholder }) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const toggleOption = (value) => {
    if (selectedValues.includes(value)) {
      onChange(selectedValues.filter(v => v !== value));
    } else {
      onChange([...selectedValues, value]);
    }
  };

  const getDisplayText = () => {
    if (selectedValues.length === 0) return placeholder || "Select options...";
    if (selectedValues.length === 1) {
      const option = options.find(o => o.value === selectedValues[0]);
      return option ? option.label : selectedValues[0];
    }
    return `${selectedValues.length} selected`;
  };

  return (
    <div className="relative" ref={dropdownRef}>
      {label && <label className="block text-xs font-medium text-gray-700 mb-1">{label}</label>}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full px-3 py-2.5 text-sm border border-gray-300 rounded-lg bg-white text-left flex items-center justify-between hover:border-gray-400 focus:ring-2 focus:ring-[#32373F] focus:border-transparent transition-colors"
      >
        <span className={selectedValues.length === 0 ? "text-gray-400" : "text-[#32373F]"}>
          {getDisplayText()}
        </span>
        <KeyboardArrowDown 
          className={`text-gray-400 transition-transform ${isOpen ? "rotate-180" : ""}`} 
          style={{ fontSize: 20 }} 
        />
      </button>
      
      {isOpen && (
        <div className="absolute z-50 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg max-h-60 overflow-auto">
          {options.map((option) => (
            <div
              key={option.value}
              onClick={() => toggleOption(option.value)}
              className="flex items-center gap-3 px-3 py-2.5 hover:bg-gray-50 cursor-pointer transition-colors"
            >
              <div className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-colors ${
                selectedValues.includes(option.value) 
                  ? "bg-[#32373F] border-[#32373F]" 
                  : "border-gray-300 bg-white"
              }`}>
                {selectedValues.includes(option.value) && (
                  <Check className="text-white" style={{ fontSize: 14 }} />
                )}
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-[#32373F]">{option.label}</p>
                {option.desc && <p className="text-xs text-gray-500">{option.desc}</p>}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

const ConferencePortal = () => {
  const agendaInputRef = useRef(null);

  // Mock pre-filled data for multiple events (would come from API via token)
  // contractedMeal: single meal type agreed in contract (breakfast, lunch, or dinner)
  const [events] = useState([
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
      contractedMeal: "lunch" // From contract - one of: breakfast, lunch, dinner
    },
    {
      id: "event-2",
      date: "January 16, 2026",
      startTime: "10:00 AM",
      endTime: "3:00 PM",
      eventName: "Executive Leadership Workshop",
      eventClassification: "Training Session",
      functionRoom: "Conference Room B",
      agreedCount: 50,
      guaranteedCount: 45,
      functionRoomRental: "$1,200.00",
      contractedMeal: "breakfast" // From contract
    },
    {
      id: "event-3",
      date: "January 17, 2026",
      startTime: "6:00 PM",
      endTime: "11:00 PM",
      eventName: "Annual Gala Dinner",
      eventClassification: "Social Event",
      functionRoom: "Grand Ballroom A & B",
      agreedCount: 300,
      guaranteedCount: 280,
      functionRoomRental: "$5,000.00",
      contractedMeal: "dinner" // From contract
    }
  ]);

  // Track active event
  const [activeEventId, setActiveEventId] = useState(events[0]?.id || "event-1");

  // Track step and form data for each event
  const [eventStates, setEventStates] = useState(() => {
    const initialStates = {};
    events.forEach(event => {
      initialStates[event.id] = {
        currentStep: 1,
        inputMethod: "form",
        formData: {
          // Room Setup
          roomSetup: "",
          roomSetupNotes: "",
          // Catering - Menu selections (meal types come from contract)
          cateringMenuItems: [], // Selected menu items
          cateringNotes: "",
          // Beverage/Bar
          beverageOpenBar: false,
          beverageCashBar: false,
          beverageWineService: false,
          beverageSoftDrinks: false,
          beverageNotes: "",
          // Audio Visual
          avProjector: false,
          avScreen: false,
          avMicrophones: false,
          avVideoConference: false,
          avRecording: false,
          avNotes: "",
          // Agenda upload
          agendaFile: null,
          agendaFileName: ""
        }
      };
    });
    return initialStates;
  });

  // Get current event's state
  const activeEvent = events.find(e => e.id === activeEventId) || events[0];
  const activeState = eventStates[activeEventId] || eventStates[events[0]?.id];
  const currentStep = activeState?.currentStep || 1;
  const inputMethod = activeState?.inputMethod || "form";
  const formData = activeState?.formData || {};

  // Helper to update active event's state
  const updateActiveEventState = (updates) => {
    setEventStates(prev => ({
      ...prev,
      [activeEventId]: {
        ...prev[activeEventId],
        ...updates
      }
    }));
  };

  const setCurrentStep = (step) => {
    updateActiveEventState({ currentStep: typeof step === 'function' ? step(currentStep) : step });
  };

  const setInputMethod = (method) => {
    updateActiveEventState({ inputMethod: method });
  };

  // For backward compatibility with existing code
  const eventData = activeEvent;

  const steps = [
    { id: "overview", title: "Event Overview", stepNumber: 1, description: "Review event details" },
    { id: "details", title: "Event Details", stepNumber: 2, description: "Setup & selections" },
    { id: "review", title: "Review", stepNumber: 3, description: "Confirm all details" },
    { id: "beo", title: "BEO Preview", stepNumber: 4, description: "View & download" }
  ];

  const roomSetupOptions = [
    { value: "theater", label: "Theater Style", capacity: "200 max" },
    { value: "classroom", label: "Classroom Style", capacity: "100 max" },
    { value: "banquet", label: "Banquet Rounds", capacity: "150 max" },
    { value: "reception", label: "Reception Style", capacity: "250 max" },
    { value: "boardroom", label: "Boardroom", capacity: "30 max" },
    { value: "ushape", label: "U-Shape", capacity: "40 max" },
    { value: "hollow", label: "Hollow Square", capacity: "50 max" }
  ];

  const handleInputChange = (field, value) => {
    updateActiveEventState({
      formData: { ...formData, [field]: value }
    });
  };

  const handleAgendaUpload = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      updateActiveEventState({
        formData: {
          ...formData,
          agendaFile: file,
          agendaFileName: file.name
        }
      });
      toast.success(`Agenda file "${file.name}" uploaded successfully`);
    }
  };

  const handleRemoveAgenda = () => {
    updateActiveEventState({
      formData: {
        ...formData,
        agendaFile: null,
        agendaFileName: ""
      }
    });
    if (agendaInputRef.current) {
      agendaInputRef.current.value = "";
    }
  };

  const handleNext = () => {
    if (currentStep < 4) {
      setCurrentStep(prev => prev + 1);
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(prev => prev - 1);
    }
  };

  const handleStepClick = (stepNumber) => {
    if (stepNumber < currentStep) {
      setCurrentStep(stepNumber);
    }
  };

  const handleSubmit = () => {
    toast.success(`BEO for "${activeEvent.eventName}" submitted successfully! You will receive a confirmation email shortly.`);
  };

  // Navigation between events
  const handleEventChange = (eventId) => {
    setActiveEventId(eventId);
  };

  const getEventProgress = (eventId) => {
    const state = eventStates[eventId];
    return state?.currentStep || 1;
  };

  const isEventComplete = (eventId) => {
    return getEventProgress(eventId) === 4;
  };

  // Get completion status text
  const getProgressText = (step) => {
    switch(step) {
      case 1: return "Overview";
      case 2: return "Details";
      case 3: return "Review";
      case 4: return "BEO Ready";
      default: return "";
    }
  };

  // Step 1: Event Overview (Read-only pre-filled data)
  const renderEventOverview = () => (
    <div className="space-y-3">
      <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-4">
        <div className="flex items-center gap-2 mb-4">
          <div className="w-8 h-8 rounded-full bg-[#32373F] flex items-center justify-center">
            <CalendarMonth className="text-white" style={{ fontSize: 16 }} />
          </div>
          <div>
            <h3 className="text-base font-semibold text-[#32373F]">Event Information</h3>
            <p className="text-xs text-gray-500">Review the details from your signed contract</p>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {/* Date */}
          <div className="bg-gray-50 rounded-lg p-3 border border-gray-100">
            <div className="flex items-center gap-1.5 mb-1">
              <CalendarMonth className="text-gray-400" style={{ fontSize: 14 }} />
              <span className="text-xs text-gray-500 font-medium">Event Date</span>
            </div>
            <p className="text-[#32373F] font-semibold text-sm">{eventData.date}</p>
          </div>

          {/* Start Time */}
          <div className="bg-gray-50 rounded-lg p-3 border border-gray-100">
            <div className="flex items-center gap-1.5 mb-1">
              <AccessTime className="text-gray-400" style={{ fontSize: 14 }} />
              <span className="text-xs text-gray-500 font-medium">Start Time</span>
            </div>
            <p className="text-[#32373F] font-semibold text-sm">{eventData.startTime}</p>
          </div>

          {/* End Time */}
          <div className="bg-gray-50 rounded-lg p-3 border border-gray-100">
            <div className="flex items-center gap-1.5 mb-1">
              <AccessTime className="text-gray-400" style={{ fontSize: 14 }} />
              <span className="text-xs text-gray-500 font-medium">End Time</span>
            </div>
            <p className="text-[#32373F] font-semibold text-sm">{eventData.endTime}</p>
          </div>

          {/* Event Name */}
          <div className="bg-gray-50 rounded-lg p-3 border border-gray-100">
            <div className="flex items-center gap-1.5 mb-1">
              <Person className="text-gray-400" style={{ fontSize: 14 }} />
              <span className="text-xs text-gray-500 font-medium">Event Name</span>
            </div>
            <p className="text-[#32373F] font-semibold text-sm">{eventData.eventName}</p>
          </div>

          {/* Event Classification */}
          <div className="bg-gray-50 rounded-lg p-3 border border-gray-100">
            <div className="flex items-center gap-1.5 mb-1">
              <Category className="text-gray-400" style={{ fontSize: 14 }} />
              <span className="text-xs text-gray-500 font-medium">Event Classification</span>
            </div>
            <p className="text-[#32373F] font-semibold text-sm">{eventData.eventClassification}</p>
          </div>

          {/* Function Room */}
          <div className="bg-gray-50 rounded-lg p-3 border border-gray-100">
            <div className="flex items-center gap-1.5 mb-1">
              <MeetingRoom className="text-gray-400" style={{ fontSize: 14 }} />
              <span className="text-xs text-gray-500 font-medium">Function Room</span>
            </div>
            <p className="text-[#32373F] font-semibold text-sm">{eventData.functionRoom}</p>
          </div>

          {/* Agreed */}
          <div className="bg-gray-50 rounded-lg p-3 border border-gray-100">
            <div className="flex items-center gap-1.5 mb-1">
              <Groups className="text-gray-400" style={{ fontSize: 14 }} />
              <span className="text-xs text-gray-500 font-medium">Agreed Attendance</span>
            </div>
            <p className="text-[#32373F] font-semibold text-sm">{eventData.agreedCount} guests</p>
          </div>

          {/* Guaranteed */}
          <div className="bg-gray-50 rounded-lg p-3 border border-gray-100">
            <div className="flex items-center gap-1.5 mb-1">
              <CheckCircle className="text-gray-400" style={{ fontSize: 14 }} />
              <span className="text-xs text-gray-500 font-medium">Guaranteed Attendance</span>
            </div>
            <p className="text-[#32373F] font-semibold text-sm">{eventData.guaranteedCount} guests</p>
          </div>

          {/* Function Room Rental */}
          <div className="bg-gray-50 rounded-lg p-3 border border-gray-100">
            <div className="flex items-center gap-1.5 mb-1">
              <AttachMoney className="text-gray-400" style={{ fontSize: 14 }} />
              <span className="text-xs text-gray-500 font-medium">Function Room Rental</span>
            </div>
            <p className="text-[#32373F] font-semibold text-sm">{eventData.functionRoomRental}</p>
          </div>
        </div>
      </div>

      {/* Info banner */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 flex items-start gap-2">
        <div className="w-6 h-6 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
          <svg className="w-3.5 h-3.5 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
          </svg>
        </div>
        <div>
          <h4 className="text-xs font-semibold text-blue-800">Contract Information</h4>
          <p className="text-xs text-blue-700 mt-0.5">
            The information above is from your signed contract. If any details need to be changed, please contact your event coordinator.
          </p>
        </div>
      </div>
    </div>
  );

  // Catering menu options for dropdown (meal types are from contract)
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

  // Beverage options for dropdown
  const beverageOptions = [
    { value: "open_bar", label: "Open Bar", desc: "Full bar service included" },
    { value: "cash_bar", label: "Cash Bar", desc: "Guests pay for drinks" },
    { value: "wine_service", label: "Wine Service", desc: "Wine with meals" },
    { value: "soft_drinks", label: "Soft Drinks", desc: "Non-alcoholic beverages" }
  ];

  // AV options for dropdown
  const avOptions = [
    { value: "projector", label: "Projector", desc: "LCD/LED projector" },
    { value: "screen", label: "Screen", desc: "Projection screen" },
    { value: "microphones", label: "Microphones", desc: "Wireless/wired mics" },
    { value: "video_conference", label: "Video Conference", desc: "VC equipment" },
    { value: "recording", label: "Recording", desc: "Audio/video recording" }
  ];

  // Step 2: Event Details Form
  const renderEventDetails = () => (
    <div className="space-y-4">
      {/* Input Method Toggle */}
      <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-4">
        <h3 className="text-sm font-semibold text-[#32373F] mb-3">How would you like to provide event details?</h3>
        <div className="flex gap-3">
          <button
            onClick={() => setInputMethod("form")}
            className={`flex-1 p-3 rounded-lg border-2 transition-all ${
              inputMethod === "form"
                ? "border-[#32373F] bg-gray-50"
                : "border-gray-200 hover:border-gray-300"
            }`}
          >
            <div className="flex items-center gap-2">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                inputMethod === "form" ? "bg-[#32373F] text-white" : "bg-gray-100 text-gray-500"
              }`}>
                <Edit style={{ fontSize: 14 }} />
              </div>
              <div className="text-left">
                <h4 className={`text-sm font-semibold ${inputMethod === "form" ? "text-[#32373F]" : "text-gray-600"}`}>
                  Fill Out Form
                </h4>
                <p className="text-xs text-gray-500">Select options for each category</p>
              </div>
            </div>
          </button>

          <button
            onClick={() => setInputMethod("agenda")}
            className={`flex-1 p-3 rounded-lg border-2 transition-all ${
              inputMethod === "agenda"
                ? "border-[#32373F] bg-gray-50"
                : "border-gray-200 hover:border-gray-300"
            }`}
          >
            <div className="flex items-center gap-2">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                inputMethod === "agenda" ? "bg-[#32373F] text-white" : "bg-gray-100 text-gray-500"
              }`}>
                <CloudUpload style={{ fontSize: 14 }} />
              </div>
              <div className="text-left">
                <h4 className={`text-sm font-semibold ${inputMethod === "agenda" ? "text-[#32373F]" : "text-gray-600"}`}>
                  Upload Agenda
                </h4>
                <p className="text-xs text-gray-500">Upload your event agenda document</p>
              </div>
            </div>
          </button>
        </div>
      </div>

      {inputMethod === "agenda" ? (
        // Agenda Upload Section
        <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-4">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-8 h-8 rounded-full bg-[#32373F] flex items-center justify-center">
              <CloudUpload className="text-white" style={{ fontSize: 16 }} />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-[#32373F]">Upload Event Agenda</h3>
              <p className="text-xs text-gray-500">Upload a document with your complete event requirements</p>
            </div>
          </div>

          <div 
            className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-[#32373F] transition-colors cursor-pointer"
            onClick={() => agendaInputRef.current?.click()}
          >
            <input
              ref={agendaInputRef}
              type="file"
              accept=".pdf,.doc,.docx,.xls,.xlsx"
              onChange={handleAgendaUpload}
              className="hidden"
            />
            
            {formData.agendaFileName ? (
              <div className="space-y-3">
                <div className="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center mx-auto">
                  <CheckCircle className="text-green-600" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-[#32373F]">{formData.agendaFileName}</p>
                  <p className="text-xs text-gray-500 mt-0.5">File uploaded successfully</p>
                </div>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleRemoveAgenda();
                  }}
                  className="text-red-600 hover:text-red-700 text-xs font-medium"
                >
                  Remove and upload different file
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center mx-auto">
                  <CloudUpload className="text-gray-400" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-[#32373F]">Drop your file here or click to browse</p>
                  <p className="text-xs text-gray-500 mt-0.5">Supports PDF, Word, and Excel files</p>
                </div>
              </div>
            )}
          </div>
        </div>
      ) : (
        // Form Sections - Side by Side Layout with Dropdowns
        <>
          {/* Row 1: Room Setup & Catering side by side */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Room Setup */}
            <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-4 flex flex-col">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-8 h-8 rounded-full bg-[#32373F] flex items-center justify-center">
                  <EventSeat className="text-white" style={{ fontSize: 16 }} />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-[#32373F]">Room Setup</h3>
                  <p className="text-xs text-gray-500">Select your preferred room configuration(s)</p>
                </div>
              </div>

              <div className="mb-3">
                <MultiSelectDropdown
                  label="Setup Style(s)"
                  options={roomSetupOptions.map(o => ({ value: o.value, label: o.label, desc: o.capacity }))}
                  selectedValues={formData.roomSetup ? formData.roomSetup.split(',').filter(Boolean) : []}
                  onChange={(selected) => handleInputChange("roomSetup", selected.join(','))}
                  placeholder="Select setup style..."
                />
              </div>

              <div className="flex-1">
                <label className="block text-xs font-medium text-gray-700 mb-1">Additional Notes</label>
                <textarea
                  value={formData.roomSetupNotes}
                  onChange={(e) => handleInputChange("roomSetupNotes", e.target.value)}
                  placeholder="Any specific requirements for room setup..."
                  className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#32373F] focus:border-transparent resize-none"
                  rows={2}
                />
              </div>
            </div>

            {/* Catering Selections */}
            <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-4 flex flex-col">
              <div className="flex items-center gap-2 mb-2">
                <div className="w-8 h-8 rounded-full bg-[#32373F] flex items-center justify-center">
                  <Restaurant className="text-white" style={{ fontSize: 16 }} />
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="text-sm font-semibold text-[#32373F]">Catering Selections</h3>
                    {/* Contracted meal type as badge */}
                    {activeEvent.contractedMeal && (
                      <span className="px-2 py-0.5 bg-green-100 text-green-700 text-[10px] font-semibold rounded-full">
                        {mealTypeLabels[activeEvent.contractedMeal]}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-gray-500">Select menu items for your {mealTypeLabels[activeEvent.contractedMeal]?.toLowerCase() || "meal"}</p>
                </div>
              </div>

              <div className="mb-3">
                <MultiSelectDropdown
                  label="Menu Items"
                  options={cateringMenuOptions}
                  selectedValues={formData.cateringMenuItems || []}
                  onChange={(selected) => handleInputChange("cateringMenuItems", selected)}
                  placeholder="Select menu items..."
                />
              </div>

              <div className="flex-1">
                <label className="block text-xs font-medium text-gray-700 mb-1">Dietary Requirements & Notes</label>
                <textarea
                  value={formData.cateringNotes}
                  onChange={(e) => handleInputChange("cateringNotes", e.target.value)}
                  placeholder="Allergies, dietary restrictions, menu preferences..."
                  className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#32373F] focus:border-transparent resize-none"
                  rows={2}
                />
              </div>
            </div>
          </div>

          {/* Row 2: Beverage/Bar & Audio Visual side by side */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Beverage/Bar Selections */}
            <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-4 flex flex-col">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-8 h-8 rounded-full bg-[#32373F] flex items-center justify-center">
                  <LocalBar className="text-white" style={{ fontSize: 16 }} />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-[#32373F]">Beverage / Bar Selections</h3>
                  <p className="text-xs text-gray-500">Select your beverage service options</p>
                </div>
              </div>

              <div className="mb-3">
                <MultiSelectDropdown
                  label="Beverage Services"
                  options={beverageOptions}
                  selectedValues={[
                    formData.beverageOpenBar && "open_bar",
                    formData.beverageCashBar && "cash_bar",
                    formData.beverageWineService && "wine_service",
                    formData.beverageSoftDrinks && "soft_drinks"
                  ].filter(Boolean)}
                  onChange={(selected) => {
                    handleInputChange("beverageOpenBar", selected.includes("open_bar"));
                    handleInputChange("beverageCashBar", selected.includes("cash_bar"));
                    handleInputChange("beverageWineService", selected.includes("wine_service"));
                    handleInputChange("beverageSoftDrinks", selected.includes("soft_drinks"));
                  }}
                  placeholder="Select beverage services..."
                />
              </div>

              <div className="flex-1">
                <label className="block text-xs font-medium text-gray-700 mb-1">Additional Notes</label>
                <textarea
                  value={formData.beverageNotes}
                  onChange={(e) => handleInputChange("beverageNotes", e.target.value)}
                  placeholder="Special requests, timing preferences..."
                  className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#32373F] focus:border-transparent resize-none"
                  rows={2}
                />
              </div>
            </div>

            {/* Audio Visual */}
            <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-4 flex flex-col">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-8 h-8 rounded-full bg-[#32373F] flex items-center justify-center">
                  <SpeakerGroup className="text-white" style={{ fontSize: 16 }} />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-[#32373F]">Audio Visual Equipment</h3>
                  <p className="text-xs text-gray-500">Select the AV equipment you need</p>
                </div>
              </div>

              <div className="mb-3">
                <MultiSelectDropdown
                  label="Equipment"
                  options={avOptions}
                  selectedValues={[
                    formData.avProjector && "projector",
                    formData.avScreen && "screen",
                    formData.avMicrophones && "microphones",
                    formData.avVideoConference && "video_conference",
                    formData.avRecording && "recording"
                  ].filter(Boolean)}
                  onChange={(selected) => {
                    handleInputChange("avProjector", selected.includes("projector"));
                    handleInputChange("avScreen", selected.includes("screen"));
                    handleInputChange("avMicrophones", selected.includes("microphones"));
                    handleInputChange("avVideoConference", selected.includes("video_conference"));
                    handleInputChange("avRecording", selected.includes("recording"));
                  }}
                  placeholder="Select AV equipment..."
                />
              </div>

              <div className="flex-1">
                <label className="block text-xs font-medium text-gray-700 mb-1">Additional AV Requirements</label>
                <textarea
                  value={formData.avNotes}
                  onChange={(e) => handleInputChange("avNotes", e.target.value)}
                  placeholder="Specific equipment needs, technical requirements..."
                  className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#32373F] focus:border-transparent resize-none"
                  rows={2}
                />
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );

  // Step 3: Review
  const renderReview = () => {
    const getRoomSetupLabel = () => {
      if (!formData.roomSetup) return "Not selected";
      const selectedValues = formData.roomSetup.split(',').filter(Boolean);
      if (selectedValues.length === 0) return "Not selected";
      const labels = selectedValues.map(val => {
        const option = roomSetupOptions.find(o => o.value === val);
        return option ? option.label : val;
      });
      return labels.join(", ");
    };

    const getSelectedCatering = () => {
      const menuItems = formData.cateringMenuItems || [];
      if (menuItems.length === 0) return "No menu items selected";
      const labels = menuItems.map(val => {
        const option = cateringMenuOptions.find(o => o.value === val);
        return option ? option.label : val;
      });
      return labels.join(", ");
    };

    const getContractedMeal = () => {
      return mealTypeLabels[activeEvent.contractedMeal] || "Not specified";
    };

    const getSelectedBeverages = () => {
      const items = [];
      if (formData.beverageOpenBar) items.push("Open Bar");
      if (formData.beverageCashBar) items.push("Cash Bar");
      if (formData.beverageWineService) items.push("Wine Service");
      if (formData.beverageSoftDrinks) items.push("Soft Drinks");
      return items.length > 0 ? items.join(", ") : "None selected";
    };

    const getSelectedAV = () => {
      const items = [];
      if (formData.avProjector) items.push("Projector");
      if (formData.avScreen) items.push("Screen");
      if (formData.avMicrophones) items.push("Microphones");
      if (formData.avVideoConference) items.push("Video Conference");
      if (formData.avRecording) items.push("Recording");
      return items.length > 0 ? items.join(", ") : "None selected";
    };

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
              Edit
            </button>
          </div>

          <div className="grid grid-cols-3 md:grid-cols-6 gap-3">
            <div>
              <p className="text-xs text-gray-500">Event Name</p>
              <p className="text-xs font-medium text-[#32373F]">{eventData.eventName}</p>
            </div>
            <div>
              <p className="text-xs text-gray-500">Date</p>
              <p className="text-xs font-medium text-[#32373F]">{eventData.date}</p>
            </div>
            <div>
              <p className="text-xs text-gray-500">Time</p>
              <p className="text-xs font-medium text-[#32373F]">{eventData.startTime} - {eventData.endTime}</p>
            </div>
            <div>
              <p className="text-xs text-gray-500">Function Room</p>
              <p className="text-xs font-medium text-[#32373F]">{eventData.functionRoom}</p>
            </div>
            <div>
              <p className="text-xs text-gray-500">Guaranteed</p>
              <p className="text-xs font-medium text-[#32373F]">{eventData.guaranteedCount} guests</p>
            </div>
            <div>
              <p className="text-xs text-gray-500">Room Rental</p>
              <p className="text-xs font-medium text-[#32373F]">{eventData.functionRoomRental}</p>
            </div>
          </div>
        </div>

        {/* Event Details Summary */}
        <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-4">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-full bg-green-100 flex items-center justify-center">
                <CheckCircle className="text-green-600" style={{ fontSize: 14 }} />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-[#32373F]">Event Details</h3>
                <p className="text-xs text-gray-500">Your selections</p>
              </div>
            </div>
            <button
              onClick={() => setCurrentStep(2)}
              className="text-xs text-[#32373F] hover:underline font-medium"
            >
              Edit
            </button>
          </div>

          {inputMethod === "agenda" && formData.agendaFileName ? (
            <div className="bg-gray-50 rounded-lg p-3 border border-gray-100">
              <div className="flex items-center gap-2">
                <Description className="text-gray-400" style={{ fontSize: 16 }} />
                <div>
                  <p className="text-xs text-gray-500">Uploaded Agenda</p>
                  <p className="text-xs font-medium text-[#32373F]">{formData.agendaFileName}</p>
                </div>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2">
              <div className="bg-gray-50 rounded-lg p-3 border border-gray-100">
                <div className="flex items-center gap-1.5 mb-1">
                  <EventSeat className="text-gray-400" style={{ fontSize: 14 }} />
                  <p className="text-xs text-gray-500">Room Setup</p>
                </div>
                <p className="text-xs font-medium text-[#32373F]">{getRoomSetupLabel()}</p>
                {formData.roomSetupNotes && (
                  <p className="text-xs text-gray-500 mt-0.5 truncate">Notes: {formData.roomSetupNotes}</p>
                )}
              </div>

              <div className="bg-gray-50 rounded-lg p-3 border border-gray-100">
                <div className="flex items-center gap-1.5 mb-1">
                  <Restaurant className="text-gray-400" style={{ fontSize: 14 }} />
                  <p className="text-xs text-gray-500">Catering</p>
                  {activeEvent.contractedMeal && (
                    <span className="px-1.5 py-0.5 bg-green-100 text-green-700 text-[9px] font-semibold rounded">
                      {mealTypeLabels[activeEvent.contractedMeal]}
                    </span>
                  )}
                </div>
                <p className="text-xs font-medium text-[#32373F]">{getSelectedCatering()}</p>
                {formData.cateringNotes && (
                  <p className="text-xs text-gray-500 mt-0.5 truncate">Notes: {formData.cateringNotes}</p>
                )}
              </div>

              <div className="bg-gray-50 rounded-lg p-3 border border-gray-100">
                <div className="flex items-center gap-1.5 mb-1">
                  <LocalBar className="text-gray-400" style={{ fontSize: 14 }} />
                  <p className="text-xs text-gray-500">Beverages</p>
                </div>
                <p className="text-xs font-medium text-[#32373F]">{getSelectedBeverages()}</p>
                {formData.beverageNotes && (
                  <p className="text-xs text-gray-500 mt-0.5 truncate">Notes: {formData.beverageNotes}</p>
                )}
              </div>

              <div className="bg-gray-50 rounded-lg p-3 border border-gray-100">
                <div className="flex items-center gap-1.5 mb-1">
                  <SpeakerGroup className="text-gray-400" style={{ fontSize: 14 }} />
                  <p className="text-xs text-gray-500">Audio Visual</p>
                </div>
                <p className="text-xs font-medium text-[#32373F]">{getSelectedAV()}</p>
                {formData.avNotes && (
                  <p className="text-xs text-gray-500 mt-0.5 truncate">Notes: {formData.avNotes}</p>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Confirmation notice */}
        <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 flex items-start gap-2">
          <div className="w-6 h-6 rounded-full bg-amber-100 flex items-center justify-center flex-shrink-0">
            <svg className="w-3.5 h-3.5 text-amber-600" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
            </svg>
          </div>
          <div>
            <h4 className="text-xs font-semibold text-amber-800">Please Review Carefully</h4>
            <p className="text-xs text-amber-700 mt-0.5">
              Make sure all information is correct before proceeding to the BEO preview. You can go back to make changes if needed.
            </p>
          </div>
        </div>
      </div>
    );
  };

  // Step 4: BEO Preview
  const renderBEOPreview = () => (
    <div className="space-y-3">
      {/* BEO Document Preview */}
      <div className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden">
        {/* BEO Header */}
        <div className="bg-[#32373F] text-white p-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold">Banquet Event Order</h2>
              <p className="text-gray-300 text-xs">BEO #2026-0115-001</p>
            </div>
            <div className="text-right">
              <p className="text-xs text-gray-300">Generated</p>
              <p className="text-sm font-semibold">January 2, 2026</p>
            </div>
          </div>
        </div>

        {/* BEO Content */}
        <div className="p-4 space-y-4">
          {/* Event Details Section */}
          <div className="border-b border-gray-200 pb-3">
            <h3 className="text-sm font-semibold text-[#32373F] mb-2 flex items-center gap-1.5">
              <CalendarMonth className="text-gray-400" style={{ fontSize: 14 }} />
              Event Details
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
              <div>
                <p className="text-gray-500">Event Name</p>
                <p className="font-medium text-[#32373F]">{eventData.eventName}</p>
              </div>
              <div>
                <p className="text-gray-500">Date</p>
                <p className="font-medium text-[#32373F]">{eventData.date}</p>
              </div>
              <div>
                <p className="text-gray-500">Time</p>
                <p className="font-medium text-[#32373F]">{eventData.startTime} - {eventData.endTime}</p>
              </div>
              <div>
                <p className="text-gray-500">Classification</p>
                <p className="font-medium text-[#32373F]">{eventData.eventClassification}</p>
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
                <p className="font-medium text-[#32373F]">{eventData.functionRoom}</p>
              </div>
              <div>
                <p className="text-gray-500">Setup Style(s)</p>
                <p className="font-medium text-[#32373F]">
                  {formData.roomSetup 
                    ? formData.roomSetup.split(',').filter(Boolean).map(val => 
                        roomSetupOptions.find(o => o.value === val)?.label || val
                      ).join(", ")
                    : "Not specified"}
                </p>
              </div>
              <div>
                <p className="text-gray-500">Guaranteed</p>
                <p className="font-medium text-[#32373F]">{eventData.guaranteedCount} guests</p>
              </div>
              <div>
                <p className="text-gray-500">Room Rental</p>
                <p className="font-medium text-[#32373F]">{eventData.functionRoomRental}</p>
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
              {eventData.contractedMeal && (
                <span className="px-2 py-0.5 bg-gray-200 text-gray-700 rounded-full text-[10px] font-semibold">
                  {mealTypeLabels[eventData.contractedMeal]}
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
            onClick={() => toast.info("Preview & Print functionality will be available soon")}
            className="flex-1 flex items-center justify-center gap-1.5 px-4 py-2.5 bg-gray-100 text-[#32373F] rounded-lg hover:bg-gray-200 transition text-sm font-medium"
          >
            <Print style={{ fontSize: 16 }} />
            Preview & Print Draft BEO
          </button>
          <button
            onClick={handleSubmit}
            className="flex-1 flex items-center justify-center gap-1.5 px-4 py-2.5 bg-green-600 text-white rounded-lg hover:bg-green-700 transition text-sm font-medium"
          >
            <CheckCircle style={{ fontSize: 16 }} />
            Submit Draft BEO to Hotel
          </button>
        </div>
      </div>

      {/* Success notice */}
      <div className="bg-green-50 border border-green-200 rounded-lg p-3 flex items-start gap-2">
        <div className="w-6 h-6 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0">
          <CheckCircle className="text-green-600" style={{ fontSize: 14 }} />
        </div>
        <div>
          <h4 className="text-xs font-semibold text-green-800">Ready to Submit</h4>
          <p className="text-xs text-green-700 mt-0.5">
            Your BEO is ready for submission. Once submitted, you'll receive a confirmation email with a copy of the finalized BEO.
          </p>
        </div>
      </div>
    </div>
  );

  const renderCurrentStep = () => {
    switch (currentStep) {
      case 1:
        return renderEventOverview();
      case 2:
        return renderEventDetails();
      case 3:
        return renderReview();
      case 4:
        return renderBEOPreview();
      default:
        return null;
    }
  };

  return (
    <>
      <div className="flex">
        <div className="flex-1 flex flex-col bg-gray-50 min-h-screen">
          <Navbar />
          <main className="mt-16 w-full px-4 sm:px-6 lg:px-8">
            <div className="max-w-[1400px] mx-auto">
              {/* Header - not sticky */}
              <div className="pt-2 pb-1">
                <PageHeader
                  title="Conference Services Portal"
                  description="Complete your event details and generate your Banquet Event Order (BEO)"
                  backTo="/home"
                  backText="Back"
                  // inline
                />
              </div>

              {/* Main Content Area with Sidebar */}
              <div className={`flex gap-4 mt-4 ${events.length > 1 ? '' : ''}`}>
                {/* Left Sidebar - Event Navigation (vertical) */}
                {events.length > 1 && (
                  <div className="hidden lg:block w-64 flex-shrink-0">
                    <div className="sticky top-20 bg-white rounded-xl border border-gray-200 shadow-sm p-3">
                      <div className="flex items-center gap-2 mb-3 pb-2 border-b border-gray-100">
                        <div className="w-7 h-7 rounded-full bg-[#32373F] flex items-center justify-center">
                          <Event className="text-white" style={{ fontSize: 14 }} />
                        </div>
                        <div>
                          <h3 className="text-sm font-semibold text-[#32373F]">Your Events</h3>
                          <p className="text-[10px] text-gray-500">{events.filter(e => isEventComplete(e.id)).length} of {events.length} complete</p>
                        </div>
                      </div>
                      
                      {/* Vertical Event Cards */}
                      <div className="flex flex-col gap-2 max-h-[calc(100vh-200px)] overflow-y-auto">
                        {events.map((event, index) => {
                          const progress = getEventProgress(event.id);
                          const isActive = event.id === activeEventId;
                          const isComplete = isEventComplete(event.id);
                          
                          return (
                            <button
                              key={event.id}
                              onClick={() => handleEventChange(event.id)}
                              className={`w-full p-3 rounded-lg border-2 transition-all text-left ${
                                isActive
                                  ? "border-[#32373F] bg-gray-50 shadow-sm"
                                  : isComplete
                                  ? "border-green-200 bg-green-50/50 hover:border-green-300"
                                  : "border-gray-200 bg-white hover:border-gray-300"
                              }`}
                            >
                              <div className="flex items-start justify-between mb-1.5">
                                <div className="flex items-center gap-1.5">
                                  <span className={`w-5 h-5 rounded-full text-xs font-bold flex items-center justify-center ${
                                    isActive 
                                      ? "bg-[#32373F] text-white" 
                                      : isComplete
                                      ? "bg-green-500 text-white"
                                      : "bg-gray-200 text-gray-600"
                                  }`}>
                                    {isComplete ? <Check style={{ fontSize: 12 }} /> : index + 1}
                                  </span>
                                  <span className={`text-xs font-medium ${
                                    isActive ? "text-[#32373F]" : "text-gray-500"
                                  }`}>
                                    {event.date}
                                  </span>
                                </div>
                                {isActive && (
                                  <span className="text-[10px] font-semibold text-white bg-[#32373F] px-1.5 py-0.5 rounded">
                                    ACTIVE
                                  </span>
                                )}
                              </div>
                              
                              <h4 className={`text-sm font-semibold line-clamp-2 mb-1 ${
                                isActive ? "text-[#32373F]" : "text-gray-700"
                              }`}>
                                {event.eventName}
                              </h4>
                              
                              <div className="flex items-center justify-between">
                                <span className="text-xs text-gray-500 truncate flex-1">{event.functionRoom}</span>
                                <span className={`text-[10px] font-medium px-1.5 py-0.5 rounded ml-1 ${
                                  isComplete 
                                    ? "bg-green-100 text-green-700"
                                    : "bg-gray-100 text-gray-600"
                                }`}>
                                  {getProgressText(progress)}
                                </span>
                              </div>
                              
                              {/* Progress bar */}
                              <div className="mt-2 h-1 bg-gray-200 rounded-full overflow-hidden">
                                <div 
                                  className={`h-full transition-all ${
                                    isComplete ? "bg-green-500" : "bg-[#32373F]"
                                  }`}
                                  style={{ width: `${(progress / 4) * 100}%` }}
                                />
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}

                {/* Main Content */}
                <div className="flex-1 min-w-0">
                  {/* Mobile Event Selector (horizontal scroll for small screens) */}
                  {events.length > 1 && (
                    <div className="lg:hidden bg-white rounded-xl border border-gray-200 shadow-sm p-3 mb-3">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <div className="w-6 h-6 rounded-full bg-[#32373F] flex items-center justify-center">
                            <Event className="text-white" style={{ fontSize: 12 }} />
                          </div>
                          <span className="text-sm font-semibold text-[#32373F]">Events ({events.length})</span>
                        </div>
                        <span className="text-xs text-gray-500">{events.filter(e => isEventComplete(e.id)).length}/{events.length} done</span>
                      </div>
                      <div className="flex gap-2 overflow-x-auto pb-1">
                        {events.map((event, index) => {
                          const isActive = event.id === activeEventId;
                          const isComplete = isEventComplete(event.id);
                          return (
                            <button
                              key={event.id}
                              onClick={() => handleEventChange(event.id)}
                              className={`flex-shrink-0 px-3 py-2 rounded-lg border-2 transition-all text-left min-w-[140px] ${
                                isActive
                                  ? "border-[#32373F] bg-gray-50"
                                  : isComplete
                                  ? "border-green-200 bg-green-50/50"
                                  : "border-gray-200 bg-white"
                              }`}
                            >
                              <div className="flex items-center gap-1.5 mb-0.5">
                                <span className={`w-4 h-4 rounded-full text-[10px] font-bold flex items-center justify-center ${
                                  isActive ? "bg-[#32373F] text-white" : isComplete ? "bg-green-500 text-white" : "bg-gray-200 text-gray-600"
                                }`}>
                                  {isComplete ? <Check style={{ fontSize: 10 }} /> : index + 1}
                                </span>
                                <span className="text-[10px] text-gray-500">{event.date}</span>
                              </div>
                              <p className="text-xs font-medium text-[#32373F] truncate">{event.eventName}</p>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Sticky Stepper */}
                  <div className="sticky top-16 z-40 border-b border-gray-200/50 backdrop-blur-sm bg-gray-50/95 rounded-lg">
                    <ConferenceStepper
                      steps={steps}
                      currentStep={currentStep}
                      onStepClick={handleStepClick}
                    />
                  </div>

                  {/* Current Step Content */}
                  <div className="py-4 space-y-4">
                    {renderCurrentStep()}
                  </div>

                  {/* Navigation Buttons */}
                  <div className="flex justify-between items-center py-4 sticky bottom-0 bg-gray-50/95 backdrop-blur-sm border-t border-gray-200/50">
                    <button
                      onClick={handleBack}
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
                        onClick={handleNext}
                        className="px-5 py-2.5 bg-[#32373F] text-white rounded-lg hover:bg-gray-800 transition font-medium"
                      >
                        {currentStep === 3 ? "Preview BEO" : "Continue"}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </main>
        </div>
      </div>
      <Footer />
    </>
  );
};

export default ConferencePortal;



