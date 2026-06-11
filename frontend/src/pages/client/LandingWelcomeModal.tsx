import React, { useState, useCallback, useRef, useEffect } from 'react';
import { Upload, FileText, Mail, Wand2, Check, ArrowLeft, AlertCircle, X } from 'lucide-react';
import { usePortalOptional } from './PortalContext';
import type { PortalData } from './PortalContext';
import {
  useUploadPortalDocumentMutation,
  useTriggerExtractionMutation,
  useGetExtractionStatusQuery,
} from '@/services/bookingEventsApi';
import ExtractionThreePanelView from './extraction/ExtractionThreePanelView';

export type LandingView = 'home' | 'uploading' | 'extracting' | 'extracted';

/** Booking + portal token for upload/extract (client portal or staff via session_link). */
export type AgendaUploadContext = {
  sessionToken: string;
  booking: PortalData['booking'];
  events: PortalData['events'];
  eventDays: string[];
  clientFirstName: string;
  hotelName: string;
  hotelCity: string;
  coordinatorName: string;
  property: PortalData['property'];
};

function portalToUploadContext(portal: PortalData): AgendaUploadContext {
  return {
    sessionToken: portal.sessionToken,
    booking: portal.booking,
    events: portal.events,
    eventDays: portal.eventDays,
    clientFirstName: portal.clientFirstName,
    hotelName: portal.hotelName,
    hotelCity: portal.hotelCity,
    coordinatorName: portal.coordinatorName,
    property: portal.property,
  };
}

type Props = {
  open: boolean;
  onStartForm: () => void;
  onClose?: () => void;
  /** Open directly on the upload step (e.g. toolbar button in workspace). */
  startInUpload?: boolean;
  /** Staff workspace: pass booking context + job session_link instead of PortalProvider. */
  context?: AgendaUploadContext | null;
  /** Staff workspace: hide hotel branding, show admin-style header. */
  staffMode?: boolean;
};

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

const LandingWelcomeModal: React.FC<Props> = ({
  open,
  onStartForm,
  onClose,
  startInUpload = false,
  context: contextProp,
  staffMode = false,
}) => {
  const portal = usePortalOptional();
  const data = contextProp ?? (portal ? portalToUploadContext(portal) : null);
  const [view, setView] = useState<LandingView>('home');

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploadedFileName, setUploadedFileName] = useState('');
  const [uploadedFileSize, setUploadedFileSize] = useState(0);
  const [jobId, setJobId] = useState<number | null>(null);
  const [uploadError, setUploadError] = useState('');
  const [extractError, setExtractError] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [uploadDocument, { isLoading: isUploading }] = useUploadPortalDocumentMutation();
  const [triggerExtraction] = useTriggerExtractionMutation();

  useEffect(() => {
    if (!open) return;
    setView(startInUpload ? 'uploading' : 'home');
    if (!startInUpload) {
      setSelectedFile(null);
      setUploadedFileName('');
      setUploadedFileSize(0);
      setJobId(null);
      setUploadError('');
      setExtractError('');
    }
  }, [open, startInUpload]);

  const sessionToken = data?.sessionToken ?? '';

  const shouldPoll = view === 'extracting' && jobId != null && Boolean(sessionToken);
  const { data: statusData } = useGetExtractionStatusQuery(
    { sessionToken, jobId: jobId! },
    { skip: !shouldPoll, pollingInterval: 2000 },
  );

  useEffect(() => {
    if (!open) {
      setView('home');
      setSelectedFile(null);
      setUploadedFileName('');
      setUploadedFileSize(0);
      setUploadError('');
      setExtractError('');
      setJobId(null);
    }
  }, [open]);

  useEffect(() => {
    if (statusData?.job.status === 'COMPLETE') {
      setView('extracted');
    } else if (statusData?.job.status === 'FAILED') {
      setExtractError('Extraction failed. Please try again.');
      setView('uploading');
    }
  }, [statusData?.job.status]);

  const booking = data?.booking;
  const events = data?.events ?? [];
  const eventDays = data?.eventDays ?? [];
  const clientFirstName = data?.clientFirstName ?? 'Guest';
  const hotelName = data?.hotelName ?? 'Hotel';
  const hotelCity = data?.hotelCity ?? '';
  const coordinatorName = data?.coordinatorName ?? 'Coordinator';
  const property = data?.property ?? null;

  const dayCount = eventDays.length;
  const evCount = events.length;
  const coordInitials =
    coordinatorName
      .split(/\s+/)
      .map((w) => w[0])
      .join('')
      .toUpperCase()
      .slice(0, 2) || '??';
  const coordEmail = property?.property_contact || booking?.booking_contact_email || '';

  const handleFileSelect = useCallback((file: File) => {
    setSelectedFile(file);
    setUploadedFileName(file.name);
    setUploadedFileSize(file.size);
    setUploadError('');
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      const file = e.dataTransfer.files?.[0];
      if (file) handleFileSelect(file);
    },
    [handleFileSelect],
  );

  const handleUploadAndExtract = useCallback(async () => {
    if (!selectedFile || !sessionToken) return;
    setUploadError('');
    try {
      const result = await uploadDocument({ sessionToken, file: selectedFile }).unwrap();
      setJobId(result.job_id);
      setView('extracting');
      await triggerExtraction({ sessionToken, jobId: result.job_id }).unwrap();
    } catch (err: unknown) {
      const e = err as { data?: { detail?: string }; message?: string };
      setUploadError(e?.data?.detail || e?.message || 'Upload failed.');
    }
  }, [selectedFile, sessionToken, uploadDocument, triggerExtraction]);


  const progressPct = statusData?.job.progress_pct ?? 0;
  const extractSteps = [
    { label: 'Document parsed', done: progressPct >= 25 },
    { label: 'Identifying requirements', done: progressPct >= 50, active: progressPct >= 25 && progressPct < 50 },
    { label: 'Matching to hotel options', done: progressPct >= 75, active: progressPct >= 50 && progressPct < 75 },
    { label: 'Preparing form', done: progressPct >= 100, active: progressPct >= 75 && progressPct < 100 },
  ];

  const isExtracted = view === 'extracted';

  if (!open) return null;

  if (!data?.sessionToken) {
    return (
      <div
        role="dialog"
        aria-modal="true"
        style={{
          position: 'fixed',
          inset: 0,
          zIndex: 2000,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: 'rgba(15, 23, 42, 0.45)',
          padding: 24,
        }}
        onClick={(e) => {
          if (e.target === e.currentTarget && onClose) onClose();
        }}
      >
        <div
          style={{
            width: 'min(480px, 100%)',
            background: 'var(--admin-bg)',
            borderRadius: 16,
            border: '1px solid var(--admin-border)',
            boxShadow: '0 24px 48px rgba(0,0,0,.18)',
            padding: '28px 32px',
            position: 'relative',
          }}
          onClick={(e) => e.stopPropagation()}
        >
          {onClose ? (
            <button
              type="button"
              aria-label="Close"
              onClick={onClose}
              style={{
                position: 'absolute',
                top: 16,
                right: 16,
                width: 32,
                height: 32,
                borderRadius: 8,
                border: '1px solid var(--admin-border)',
                background: 'var(--admin-surface)',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <X size={14} color="var(--admin-muted)" />
            </button>
          ) : null}
          <h2 style={{ margin: '0 0 8px', fontSize: 18, fontWeight: 600, color: 'var(--admin-text)' }}>
            Portal link required
          </h2>
          <p style={{ margin: 0, fontSize: 13, color: 'var(--admin-muted)', lineHeight: 1.5 }}>
            Initiate this booking first to generate a client portal link. Document upload uses that link to attach files
            to the booking.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="client-welcome-title"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 2000,
        display: 'flex',
        alignItems: isExtracted ? 'stretch' : 'center',
        justifyContent: 'center',
        background: 'rgba(15, 23, 42, 0.45)',
        overflowY: isExtracted ? 'hidden' : 'auto',
        padding: isExtracted ? 8 : 24,
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget && view === 'home' && onClose) onClose();
      }}
    >
      <div
        style={{
          flex: isExtracted ? 1 : undefined,
          width: isExtracted ? 'auto' : 'min(860px, 100%)',
          maxWidth: isExtracted ? 'none' : undefined,
          minHeight: isExtracted ? 0 : undefined,
          maxHeight: isExtracted ? 'none' : '92vh',
          overflowY: isExtracted ? 'hidden' : 'auto',
          display: isExtracted ? 'flex' : undefined,
          flexDirection: isExtracted ? 'column' : undefined,
          background: 'var(--admin-bg)',
          borderRadius: isExtracted ? 10 : 16,
          border: '1px solid var(--admin-border)',
          boxShadow: '0 24px 48px rgba(0,0,0,.18)',
          padding: isExtracted ? '8px 12px 10px' : '28px 32px 32px',
          position: 'relative',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {onClose ? (
          <button
            type="button"
            aria-label="Close"
            onClick={onClose}
            style={{
              position: 'absolute',
              top: isExtracted ? 8 : 16,
              right: isExtracted ? 8 : 16,
              width: 32,
              height: 32,
              borderRadius: 8,
              border: '1px solid var(--admin-border)',
              background: 'var(--admin-surface)',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <X size={14} color="var(--admin-muted)" />
          </button>
        ) : null}

        <div
          style={{
            display: 'flex',
            flexDirection: isExtracted ? 'row' : 'column',
            alignItems: isExtracted ? 'center' : 'center',
            justifyContent: isExtracted ? 'space-between' : 'center',
            gap: isExtracted ? 8 : 6,
            marginBottom: isExtracted ? 6 : 20,
            paddingRight: isExtracted ? 36 : 0,
            flexShrink: 0,
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: isExtracted ? 'flex-start' : 'center', gap: isExtracted ? 2 : 6, minWidth: 0 }}>
            {staffMode ? (
              <div
                id="client-welcome-title"
                style={{
                  font: '600 10px/1 var(--font-mono)',
                  letterSpacing: '.14em',
                  textTransform: 'uppercase',
                  color: 'var(--admin-dim)',
                }}
              >
                UPLOAD & EXTRACT
              </div>
            ) : (
              <>
                <h1
                  id="client-welcome-title"
                  style={{
                    fontFamily: 'var(--font-sans)',
                    fontWeight: 600,
                    fontSize: isExtracted ? 14 : 28,
                    textTransform: 'uppercase',
                    letterSpacing: isExtracted ? '.06em' : '.08em',
                    color: 'var(--admin-text)',
                    margin: 0,
                    lineHeight: 1.2,
                    textAlign: isExtracted ? 'left' : 'center',
                  }}
                >
                  {hotelName}
                </h1>
                {!isExtracted ? (
                  <div
                    style={{
                      width: 56,
                      height: 2,
                      background: 'linear-gradient(90deg, #4a9eff 0%, #7bb8ff 50%, #4a9eff 100%)',
                      borderRadius: 1,
                    }}
                  />
                ) : null}
                {hotelCity ? (
                  <span
                    style={{
                      fontFamily: 'var(--font-mono)',
                      fontWeight: 500,
                      fontSize: 10,
                      textTransform: 'uppercase',
                      letterSpacing: '.08em',
                      color: 'var(--admin-muted)',
                      lineHeight: 1.2,
                    }}
                  >
                    {hotelCity} &middot; Conference Services
                  </span>
                ) : null}
              </>
            )}
          </div>
        </div>

        {view === 'home' && (
          <>
            <div
              style={{
                background: 'var(--admin-surface)',
                borderRadius: 10,
                border: '1px solid var(--admin-border)',
                padding: '20px 32px',
                marginBottom: 14,
                boxShadow: 'var(--shadow-sm)',
              }}
            >
              <h2 style={{ margin: '0 0 4px', fontSize: 20, fontWeight: 600, color: 'var(--admin-text)' }}>
                Welcome, {clientFirstName}
              </h2>
              <p style={{ margin: 0, fontSize: 14, color: 'var(--admin-dim)', lineHeight: 1.6 }}>
                You have been invited to provide event details for <strong>{booking?.booking_name ?? 'your event'}</strong>. Your
                conference coordinator has set up {evCount} event{evCount === 1 ? '' : 's'}
                {dayCount > 0 ? ` across ${dayCount} day${dayCount === 1 ? '' : 's'}` : ''}. Please provide catering,
                AV, and room setup requirements for each event.
              </p>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginBottom: 14 }}>
              <div
                style={{
                  background: 'var(--admin-surface)',
                  borderRadius: 10,
                  border: '1px solid var(--admin-border)',
                  padding: '22px 24px',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  textAlign: 'center',
                  gap: 10,
                  boxShadow: 'var(--shadow-sm)',
                }}
              >
                <div
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: 10,
                    background: '#eef4ff',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Upload size={20} color="#4a9eff" />
                </div>
                <div>
                  <h3 style={{ margin: '0 0 4px', fontSize: 15, fontWeight: 600, color: 'var(--admin-text)' }}>
                    Upload a file
                  </h3>
                  <p style={{ margin: 0, fontSize: 13, color: 'var(--admin-muted)', lineHeight: 1.5 }}>
                    Upload your BEO, PDF, or spreadsheet and our AI will extract event details automatically.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setView('uploading')}
                  style={{
                    marginTop: 'auto',
                    padding: '9px 24px',
                    borderRadius: 7,
                    border: 'none',
                    background: '#4a9eff',
                    color: '#fff',
                    fontSize: 13,
                    fontWeight: 600,
                    cursor: 'pointer',
                    fontFamily: 'var(--font-sans)',
                  }}
                >
                  Upload File
                </button>
              </div>
              <div
                style={{
                  background: 'var(--admin-surface)',
                  borderRadius: 10,
                  border: '1px solid var(--admin-border)',
                  padding: '22px 24px',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  textAlign: 'center',
                  gap: 10,
                  boxShadow: 'var(--shadow-sm)',
                }}
              >
                <div
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: 10,
                    background: '#f3f4f6',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <FileText size={20} color="#64748b" />
                </div>
                <div>
                  <h3 style={{ margin: '0 0 4px', fontSize: 15, fontWeight: 600, color: 'var(--admin-text)' }}>
                    Enter manually
                  </h3>
                  <p style={{ margin: 0, fontSize: 13, color: 'var(--admin-muted)', lineHeight: 1.5 }}>
                    Fill out event requirements step by step using our guided form.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onStartForm}
                  style={{
                    marginTop: 'auto',
                    padding: '9px 24px',
                    borderRadius: 7,
                    border: '1px solid var(--admin-border)',
                    background: 'var(--admin-surface)',
                    color: 'var(--admin-text)',
                    fontSize: 13,
                    fontWeight: 600,
                    cursor: 'pointer',
                    fontFamily: 'var(--font-sans)',
                  }}
                >
                  Start Form
                </button>
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
              <div
                style={{
                  background: 'var(--admin-surface)',
                  borderRadius: 10,
                  border: '1px solid var(--admin-border)',
                  padding: '18px 24px',
                  boxShadow: 'var(--shadow-sm)',
                }}
              >
                <h3
                  style={{
                    margin: '0 0 12px',
                    fontSize: 12,
                    fontWeight: 600,
                    color: 'var(--admin-dim)',
                    textTransform: 'uppercase',
                    letterSpacing: '.04em',
                  }}
                >
                  What to expect
                </h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {[
                    { num: 1, title: 'Review events', desc: 'See the events your coordinator has prepared' },
                    { num: 2, title: 'Provide details', desc: 'Add catering, AV, and room setup for each event' },
                    { num: 3, title: 'Submit & sign', desc: 'Review your BEO and sign electronically' },
                  ].map((step) => (
                    <div key={step.num} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div
                        style={{
                          width: 28,
                          height: 28,
                          borderRadius: '50%',
                          background: '#eef4ff',
                          color: '#4a9eff',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: 12,
                          fontWeight: 700,
                          flexShrink: 0,
                        }}
                      >
                        {step.num}
                      </div>
                      <div>
                        <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--admin-text)', lineHeight: 1.3 }}>
                          {step.title}
                        </div>
                        <div style={{ fontSize: 11, color: 'var(--admin-muted)', lineHeight: 1.3 }}>{step.desc}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <div
                style={{
                  background: 'var(--admin-surface)',
                  borderRadius: 10,
                  border: '1px solid var(--admin-border)',
                  padding: '18px 24px',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'center',
                  gap: 14,
                  boxShadow: 'var(--shadow-sm)',
                }}
              >
                <h3
                  style={{
                    margin: 0,
                    fontSize: 12,
                    fontWeight: 600,
                    color: 'var(--admin-dim)',
                    textTransform: 'uppercase',
                    letterSpacing: '.04em',
                  }}
                >
                  Your Coordinator
                </h3>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div
                    style={{
                      width: 42,
                      height: 42,
                      borderRadius: '50%',
                      background: '#e0e7ff',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: 15,
                      fontWeight: 700,
                      color: '#3730a3',
                      flexShrink: 0,
                    }}
                  >
                    {coordInitials}
                  </div>
                  <div>
                    <div style={{ fontSize: 15, fontWeight: 600, color: 'var(--admin-text)' }}>{coordinatorName}</div>
                    {coordEmail ? (
                      <div
                        style={{
                          fontSize: 12,
                          color: 'var(--admin-muted)',
                          display: 'flex',
                          alignItems: 'center',
                          gap: 4,
                          marginTop: 2,
                        }}
                      >
                        <Mail size={11} color="var(--admin-muted)" />
                        {coordEmail}
                      </div>
                    ) : null}
                  </div>
                </div>
                <p style={{ margin: 0, fontSize: 12, color: 'var(--admin-muted)', lineHeight: 1.5 }}>
                  Questions about your event? Reach out to your coordinator directly via email.
                </p>
              </div>
            </div>
          </>
        )}

        {view === 'uploading' && (
          <div style={{ maxWidth: 620, margin: '0 auto' }}>
            <button
              type="button"
              onClick={() => {
                if (startInUpload && onClose) {
                  onClose();
                  return;
                }
                setView('home');
                setSelectedFile(null);
                setUploadError('');
              }}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 5,
                background: 'none',
                border: 'none',
                fontSize: 13,
                color: '#4a9eff',
                fontWeight: 600,
                cursor: 'pointer',
                fontFamily: 'var(--font-sans)',
                padding: 0,
                marginBottom: 16,
              }}
            >
              <ArrowLeft size={14} /> Back
            </button>
            <div
              style={{
                fontSize: 11,
                fontWeight: 600,
                color: 'var(--admin-muted)',
                textTransform: 'uppercase',
                letterSpacing: '.06em',
                marginBottom: 4,
              }}
            >
              Upload & Extract
            </div>
            <h2 style={{ margin: '0 0 4px', fontSize: 20, fontWeight: 700, color: 'var(--admin-text)' }}>
              {staffMode ? 'Upload Agenda Document' : 'Upload Your Document'}
            </h2>
            <p style={{ margin: '0 0 18px', fontSize: 13, color: 'var(--admin-dim)' }}>
              {staffMode
                ? 'Upload a BEO, PDF, or spreadsheet to extract event line items.'
                : 'Upload a BEO, PDF, or spreadsheet to auto-fill your event form.'}
            </p>

            {uploadError ? (
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '10px 14px',
                  borderRadius: 8,
                  background: '#fef2f2',
                  border: '1px solid #fecaca',
                  marginBottom: 14,
                  fontSize: 12,
                  color: '#dc2626',
                }}
              >
                <AlertCircle size={14} />
                {uploadError}
              </div>
            ) : null}
            {extractError ? (
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '10px 14px',
                  borderRadius: 8,
                  background: '#fef2f2',
                  border: '1px solid #fecaca',
                  marginBottom: 14,
                  fontSize: 12,
                  color: '#dc2626',
                }}
              >
                <AlertCircle size={14} />
                {extractError}
              </div>
            ) : null}

            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.docx,.xlsx,.xls,.doc,.csv,.msg"
              style={{ display: 'none' }}
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) handleFileSelect(f);
              }}
            />

            <div
              onClick={() => fileInputRef.current?.click()}
              onDragOver={(e) => e.preventDefault()}
              onDrop={handleDrop}
              style={{
                border: '2px dashed var(--admin-border)',
                borderRadius: 10,
                padding: '36px 24px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 10,
                background: 'var(--admin-surface)',
                marginBottom: 14,
                cursor: 'pointer',
              }}
            >
              <Upload size={32} color="var(--admin-muted)" strokeWidth={1.5} />
              <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--admin-text)' }}>Drag & drop your file here</div>
              <div style={{ fontSize: 12, color: 'var(--admin-muted)' }}>
                or click to browse &middot; PDF, DOCX, XLSX up to 10 MB
              </div>
            </div>

            {(selectedFile || uploadedFileName) ? (
              <div
                style={{
                  background: 'var(--admin-surface)',
                  borderRadius: 8,
                  border: `1px solid ${selectedFile ? 'var(--admin-border)' : '#f59e0b'}`,
                  padding: '10px 14px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  marginBottom: 16,
                }}
              >
                <FileText size={16} color={selectedFile ? '#4a9eff' : '#f59e0b'} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--admin-text)' }}>{uploadedFileName}</div>
                  <div style={{ fontSize: 11, color: selectedFile ? 'var(--admin-muted)' : '#b45309' }}>
                    {selectedFile
                      ? `${formatFileSize(uploadedFileSize)} · Ready to extract`
                      : 'Re-select file to extract (file was cleared after reload)'}
                  </div>
                </div>
                {selectedFile ? <Check size={15} color="#16a34a" /> : null}
              </div>
            ) : null}

            <button
              type="button"
              onClick={() => void handleUploadAndExtract()}
              disabled={!selectedFile || isUploading}
              title={!selectedFile && uploadedFileName ? 'Re-select your file first' : undefined}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                padding: '10px 24px',
                borderRadius: 7,
                border: 'none',
                background: selectedFile && !isUploading ? '#4a9eff' : '#94a3b8',
                color: '#fff',
                fontSize: 13,
                fontWeight: 600,
                cursor: selectedFile && !isUploading ? 'pointer' : 'not-allowed',
                fontFamily: 'var(--font-sans)',
                opacity: selectedFile ? 1 : 0.6,
              }}
            >
              <Wand2 size={15} /> {isUploading ? 'Uploading...' : 'Extract with AI'}
            </button>
          </div>
        )}

        {view === 'extracting' && (
          <div style={{ maxWidth: 520, margin: '0 auto' }}>
            <div
              style={{
                fontSize: 11,
                fontWeight: 600,
                color: 'var(--admin-muted)',
                textTransform: 'uppercase',
                letterSpacing: '.06em',
                marginBottom: 4,
              }}
            >
              Upload & Extract
            </div>
            <h2 style={{ margin: '0 0 4px', fontSize: 20, fontWeight: 700, color: 'var(--admin-text)' }}>
              Extracting Details...
            </h2>
            <p style={{ margin: '0 0 18px', fontSize: 13, color: 'var(--admin-dim)' }}>
              Our AI is reading your document and matching requirements.
            </p>
            <div
              style={{
                background: 'var(--admin-surface)',
                borderRadius: 10,
                border: '1px solid var(--admin-border)',
                padding: '24px 24px',
                boxShadow: 'var(--shadow-sm)',
              }}
            >
              <div style={{ marginBottom: 20 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 6 }}>
                  <span style={{ fontWeight: 600, color: 'var(--admin-text)' }}>Processing...</span>
                  <span style={{ color: 'var(--admin-muted)' }}>{progressPct}%</span>
                </div>
                <div style={{ height: 6, borderRadius: 3, background: '#e5e7eb', overflow: 'hidden' }}>
                  <div
                    style={{
                      width: `${progressPct}%`,
                      height: '100%',
                      borderRadius: 3,
                      background: '#4a9eff',
                      transition: 'width .5s',
                    }}
                  />
                </div>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {extractSteps.map((step, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    {step.done ? (
                      <div
                        style={{
                          width: 20,
                          height: 20,
                          borderRadius: '50%',
                          background: '#d1fae5',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0,
                        }}
                      >
                        <Check size={12} color="#059669" />
                      </div>
                    ) : step.active ? (
                      <div
                        style={{
                          width: 20,
                          height: 20,
                          borderRadius: '50%',
                          border: '2px solid #4a9eff',
                          background: '#eef4ff',
                          flexShrink: 0,
                        }}
                      />
                    ) : (
                      <div
                        style={{
                          width: 20,
                          height: 20,
                          borderRadius: '50%',
                          border: '2px solid #e5e7eb',
                          background: '#fff',
                          flexShrink: 0,
                        }}
                      />
                    )}
                    <span
                      style={{
                        fontSize: 13,
                        fontWeight: step.done || step.active ? 600 : 400,
                        color: step.done ? '#059669' : step.active ? 'var(--admin-text)' : 'var(--admin-muted)',
                      }}
                    >
                      {step.label}
                    </span>
                  </div>
                ))}
              </div>
              <div style={{ marginTop: 16, fontSize: 12, color: 'var(--admin-muted)', fontStyle: 'italic' }}>
                This usually takes 15–30 seconds
              </div>
            </div>
          </div>
        )}

        {view === 'extracted' && jobId != null && statusData?.results ? (
          <div style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column' }}>
            <ExtractionThreePanelView
              sessionToken={sessionToken}
              jobId={jobId}
              results={statusData.results}
              events={events}
              sourceDocumentText={statusData.source_document_text ?? null}
              originalFileName={statusData.job.file_name ?? uploadedFileName}
              propertyId={data?.booking?.mirror_property_id ?? data?.property?.id}
              hasEventGaps={Boolean(statusData.job.has_event_gaps)}
              onApplyDone={onStartForm}
              onClose={onClose}
            />
          </div>
        ) : null}
      </div>
    </div>
  );
};

export default LandingWelcomeModal;
