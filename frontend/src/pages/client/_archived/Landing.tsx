import React, { useState, useCallback, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Upload, FileText, Mail, Wand2, Check, ChevronRight, ArrowLeft, AlertCircle } from 'lucide-react';
import { usePortal } from './PortalContext';
import { ConfBadge } from '@/components/portal/PortalShell';
import {
  useUploadPortalDocumentMutation,
  useTriggerExtractionMutation,
  useGetExtractionStatusQuery,
  useApplyExtractionMutation,
} from '@/services/bookingEventsApi';
type View = 'home' | 'uploading' | 'extracting' | 'extracted';

const BADGE_MAP: Record<string, string> = {
  MATCHED: 'high',
  REVIEW: 'low',
  NOT_AVAILABLE: 'manual',
};

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

const Landing: React.FC = () => {
  const navigate = useNavigate();
  const { booking, events, eventDays, clientFirstName, hotelName, hotelCity, coordinatorName, property, sessionToken } = usePortal();
  const [view, setView] = useState<View>('home');

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploadedFileName, setUploadedFileName] = useState('');
  const [uploadedFileSize, setUploadedFileSize] = useState(0);
  const [jobId, setJobId] = useState<number | null>(null);
  const [uploadError, setUploadError] = useState('');
  const [extractError, setExtractError] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [uploadDocument, { isLoading: isUploading }] = useUploadPortalDocumentMutation();
  const [triggerExtraction] = useTriggerExtractionMutation();
  const [applyExtraction, { isLoading: isApplying }] = useApplyExtractionMutation();

  const shouldPoll = view === 'extracting' && jobId != null;
  const { data: statusData } = useGetExtractionStatusQuery(
    { sessionToken, jobId: jobId! },
    { skip: !shouldPoll, pollingInterval: 2000 },
  );

  useEffect(() => {
    if (statusData?.job.status === 'COMPLETE') {
      setView('extracted');
    } else if (statusData?.job.status === 'FAILED') {
      setExtractError('Extraction failed. Please try again.');
      setView('uploading');
    }
  }, [statusData?.job.status]);

  const dayCount = eventDays.length;
  const evCount = events.length;
  const coordInitials = coordinatorName.split(/\s+/).map((w) => w[0]).join('').toUpperCase().slice(0, 2) || '??';
  const coordEmail = property?.property_contact || booking.booking_contact_email || '';

  const handleFileSelect = useCallback((file: File) => {
    setSelectedFile(file);
    setUploadedFileName(file.name);
    setUploadedFileSize(file.size);
    setUploadError('');
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file) handleFileSelect(file);
  }, [handleFileSelect]);

  const handleUploadAndExtract = useCallback(async () => {
    if (!selectedFile) return;
    setUploadError('');
    try {
      const result = await uploadDocument({ sessionToken, file: selectedFile }).unwrap();
      setJobId(result.job_id);
      setView('extracting');
      await triggerExtraction({ sessionToken, jobId: result.job_id }).unwrap();
    } catch (err: any) {
      setUploadError(err?.data?.detail || err?.message || 'Upload failed.');
    }
  }, [selectedFile, sessionToken, uploadDocument, triggerExtraction]);

  const handleApplyAndContinue = useCallback(async () => {
    if (!jobId || !statusData?.results) return;
    const matchedIds = statusData.results
      .filter((r) => r.match_status === 'MATCHED')
      .map((r) => r.id);
    if (matchedIds.length > 0 && events.length > 0) {
      try {
        await applyExtraction({
          sessionToken,
          jobId,
          eventId: events[0].id,
          acceptedResultIds: matchedIds,
        }).unwrap();
      } catch {
        // proceed anyway
      }
    }
    navigate('events');
  }, [jobId, statusData, events, sessionToken, applyExtraction, navigate]);

  const progressPct = statusData?.job.progress_pct ?? 0;
  const extractSteps = [
    { label: 'Document parsed', done: progressPct >= 25 },
    { label: 'Identifying requirements', done: progressPct >= 50, active: progressPct >= 25 && progressPct < 50 },
    { label: 'Matching to hotel options', done: progressPct >= 75, active: progressPct >= 50 && progressPct < 75 },
    { label: 'Preparing form', done: progressPct >= 100, active: progressPct >= 75 && progressPct < 100 },
  ];

  const results = statusData?.results || [];
  const matchedCount = results.filter((r) => r.match_status === 'MATCHED').length;
  const totalCount = results.length;

  const isExtracted = view === 'extracted';

  return (
    <div
      style={{
        height: '100vh',
        background: 'var(--admin-bg)',
        display: 'flex',
        alignItems: isExtracted ? 'flex-start' : 'center',
        justifyContent: 'center',
        overflowY: 'auto',
      }}
    >
      <div style={{ width: isExtracted ? '100%' : 860, maxWidth: isExtracted ? 1100 : '100%', padding: isExtracted ? '24px 40px' : '0 32px' }}>
        {/* Hotel branding header */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, marginBottom: 20 }}>
          <h1 style={{ fontFamily: 'var(--font-sans)', fontWeight: 600, fontSize: 28, textTransform: 'uppercase', letterSpacing: '.08em', color: 'var(--admin-text)', margin: 0, lineHeight: 1.2 }}>
            {hotelName}
          </h1>
          <div style={{ width: 56, height: 2, background: 'linear-gradient(90deg, #4a9eff 0%, #7bb8ff 50%, #4a9eff 100%)', borderRadius: 1 }} />
          {hotelCity && (
            <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 500, fontSize: 10, textTransform: 'uppercase', letterSpacing: '.08em', color: 'var(--admin-muted)', lineHeight: 1.2 }}>
              {hotelCity} &middot; Conference Services
            </span>
          )}
        </div>

        {/* ── HOME VIEW ─────────────────────────────────────────── */}
        {view === 'home' && (
          <>
            <div style={{ background: 'var(--admin-surface)', borderRadius: 10, border: '1px solid var(--admin-border)', padding: '20px 32px', marginBottom: 14, boxShadow: 'var(--shadow-sm)' }}>
              <h2 style={{ margin: '0 0 4px', fontSize: 20, fontWeight: 600, color: 'var(--admin-text)' }}>Welcome, {clientFirstName}</h2>
              <p style={{ margin: 0, fontSize: 14, color: 'var(--admin-dim)', lineHeight: 1.6 }}>
                You have been invited to provide event details for <strong>{booking.booking_name}</strong>. Your conference coordinator has set up {evCount} event{evCount === 1 ? '' : 's'}
                {dayCount > 0 ? ` across ${dayCount} day${dayCount === 1 ? '' : 's'}` : ''}.
                Please provide catering, AV, and room setup requirements for each event.
              </p>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginBottom: 14 }}>
              <div style={{ background: 'var(--admin-surface)', borderRadius: 10, border: '1px solid var(--admin-border)', padding: '22px 24px', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: 10, boxShadow: 'var(--shadow-sm)' }}>
                <div style={{ width: 44, height: 44, borderRadius: 10, background: '#eef4ff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Upload size={20} color="#4a9eff" />
                </div>
                <div>
                  <h3 style={{ margin: '0 0 4px', fontSize: 15, fontWeight: 600, color: 'var(--admin-text)' }}>Upload a file</h3>
                  <p style={{ margin: 0, fontSize: 13, color: 'var(--admin-muted)', lineHeight: 1.5 }}>
                    Upload your BEO, PDF, or spreadsheet and our AI will extract event details automatically.
                  </p>
                </div>
                <button onClick={() => setView('uploading')} style={{ marginTop: 'auto', padding: '9px 24px', borderRadius: 7, border: 'none', background: '#4a9eff', color: '#fff', fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: 'var(--font-sans)' }}>
                  Upload File
                </button>
              </div>
              <div style={{ background: 'var(--admin-surface)', borderRadius: 10, border: '1px solid var(--admin-border)', padding: '22px 24px', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: 10, boxShadow: 'var(--shadow-sm)' }}>
                <div style={{ width: 44, height: 44, borderRadius: 10, background: '#f3f4f6', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <FileText size={20} color="#64748b" />
                </div>
                <div>
                  <h3 style={{ margin: '0 0 4px', fontSize: 15, fontWeight: 600, color: 'var(--admin-text)' }}>Enter manually</h3>
                  <p style={{ margin: 0, fontSize: 13, color: 'var(--admin-muted)', lineHeight: 1.5 }}>
                    Fill out event requirements step by step using our guided form.
                  </p>
                </div>
                <button onClick={() => navigate('events')} style={{ marginTop: 'auto', padding: '9px 24px', borderRadius: 7, border: '1px solid var(--admin-border)', background: 'var(--admin-surface)', color: 'var(--admin-text)', fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: 'var(--font-sans)' }}>
                  Start Form
                </button>
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
              <div style={{ background: 'var(--admin-surface)', borderRadius: 10, border: '1px solid var(--admin-border)', padding: '18px 24px', boxShadow: 'var(--shadow-sm)' }}>
                <h3 style={{ margin: '0 0 12px', fontSize: 12, fontWeight: 600, color: 'var(--admin-dim)', textTransform: 'uppercase', letterSpacing: '.04em' }}>What to expect</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {[
                    { num: 1, title: 'Review events', desc: 'See the events your coordinator has prepared' },
                    { num: 2, title: 'Provide details', desc: 'Add catering, AV, and room setup for each event' },
                    { num: 3, title: 'Submit & sign', desc: 'Review your BEO and sign electronically' },
                  ].map((step) => (
                    <div key={step.num} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div style={{ width: 28, height: 28, borderRadius: '50%', background: '#eef4ff', color: '#4a9eff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700, flexShrink: 0 }}>{step.num}</div>
                      <div>
                        <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--admin-text)', lineHeight: 1.3 }}>{step.title}</div>
                        <div style={{ fontSize: 11, color: 'var(--admin-muted)', lineHeight: 1.3 }}>{step.desc}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <div style={{ background: 'var(--admin-surface)', borderRadius: 10, border: '1px solid var(--admin-border)', padding: '18px 24px', display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 14, boxShadow: 'var(--shadow-sm)' }}>
                <h3 style={{ margin: 0, fontSize: 12, fontWeight: 600, color: 'var(--admin-dim)', textTransform: 'uppercase', letterSpacing: '.04em' }}>Your Coordinator</h3>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div style={{ width: 42, height: 42, borderRadius: '50%', background: '#e0e7ff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 15, fontWeight: 700, color: '#3730a3', flexShrink: 0 }}>{coordInitials}</div>
                  <div>
                    <div style={{ fontSize: 15, fontWeight: 600, color: 'var(--admin-text)' }}>{coordinatorName}</div>
                    {coordEmail && (
                      <div style={{ fontSize: 12, color: 'var(--admin-muted)', display: 'flex', alignItems: 'center', gap: 4, marginTop: 2 }}>
                        <Mail size={11} color="var(--admin-muted)" />{coordEmail}
                      </div>
                    )}
                  </div>
                </div>
                <p style={{ margin: 0, fontSize: 12, color: 'var(--admin-muted)', lineHeight: 1.5 }}>
                  Questions about your event? Reach out to your coordinator directly via email.
                </p>
              </div>
            </div>
          </>
        )}

        {/* ── UPLOAD VIEW ───────────────────────────────────────── */}
        {view === 'uploading' && (
          <div style={{ maxWidth: 620, margin: '0 auto' }}>
            <button onClick={() => { setView('home'); setSelectedFile(null); setUploadError(''); }} style={{ display: 'flex', alignItems: 'center', gap: 5, background: 'none', border: 'none', fontSize: 13, color: '#4a9eff', fontWeight: 600, cursor: 'pointer', fontFamily: 'var(--font-sans)', padding: 0, marginBottom: 16 }}>
              <ArrowLeft size={14} /> Back
            </button>
            <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--admin-muted)', textTransform: 'uppercase', letterSpacing: '.06em', marginBottom: 4 }}>Upload & Extract</div>
            <h2 style={{ margin: '0 0 4px', fontSize: 20, fontWeight: 700, color: 'var(--admin-text)' }}>Upload Your Document</h2>
            <p style={{ margin: '0 0 18px', fontSize: 13, color: 'var(--admin-dim)' }}>Upload a BEO, PDF, or spreadsheet to auto-fill your event form.</p>

            {uploadError && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 14px', borderRadius: 8, background: '#fef2f2', border: '1px solid #fecaca', marginBottom: 14, fontSize: 12, color: '#dc2626' }}>
                <AlertCircle size={14} />{uploadError}
              </div>
            )}
            {extractError && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 14px', borderRadius: 8, background: '#fef2f2', border: '1px solid #fecaca', marginBottom: 14, fontSize: 12, color: '#dc2626' }}>
                <AlertCircle size={14} />{extractError}
              </div>
            )}

            <input ref={fileInputRef} type="file" accept=".pdf,.docx,.xlsx,.xls,.doc,.csv,.msg" style={{ display: 'none' }} onChange={(e) => { const f = e.target.files?.[0]; if (f) handleFileSelect(f); }} />

            <div
              onClick={() => fileInputRef.current?.click()}
              onDragOver={(e) => e.preventDefault()}
              onDrop={handleDrop}
              style={{ border: '2px dashed var(--admin-border)', borderRadius: 10, padding: '36px 24px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, background: 'var(--admin-surface)', marginBottom: 14, cursor: 'pointer' }}
            >
              <Upload size={32} color="var(--admin-muted)" strokeWidth={1.5} />
              <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--admin-text)' }}>Drag & drop your file here</div>
              <div style={{ fontSize: 12, color: 'var(--admin-muted)' }}>or click to browse &middot; PDF, DOCX, XLSX up to 10 MB</div>
            </div>

            {selectedFile && (
              <div style={{ background: 'var(--admin-surface)', borderRadius: 8, border: '1px solid var(--admin-border)', padding: '10px 14px', display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
                <FileText size={16} color="#4a9eff" />
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--admin-text)' }}>{uploadedFileName}</div>
                  <div style={{ fontSize: 11, color: 'var(--admin-muted)' }}>{formatFileSize(uploadedFileSize)} &middot; Ready to extract</div>
                </div>
                <Check size={15} color="#16a34a" />
              </div>
            )}

            <button
              onClick={handleUploadAndExtract}
              disabled={!selectedFile || isUploading}
              style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 24px', borderRadius: 7, border: 'none', background: selectedFile && !isUploading ? '#4a9eff' : '#94a3b8', color: '#fff', fontSize: 13, fontWeight: 600, cursor: selectedFile && !isUploading ? 'pointer' : 'not-allowed', fontFamily: 'var(--font-sans)', opacity: selectedFile ? 1 : 0.6 }}
            >
              <Wand2 size={15} /> {isUploading ? 'Uploading...' : 'Extract with AI'}
            </button>
          </div>
        )}

        {/* ── EXTRACTING VIEW ───────────────────────────────────── */}
        {view === 'extracting' && (
          <div style={{ maxWidth: 520, margin: '0 auto' }}>
            <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--admin-muted)', textTransform: 'uppercase', letterSpacing: '.06em', marginBottom: 4 }}>Upload & Extract</div>
            <h2 style={{ margin: '0 0 4px', fontSize: 20, fontWeight: 700, color: 'var(--admin-text)' }}>Extracting Details...</h2>
            <p style={{ margin: '0 0 18px', fontSize: 13, color: 'var(--admin-dim)' }}>Our AI is reading your document and matching requirements.</p>
            <div style={{ background: 'var(--admin-surface)', borderRadius: 10, border: '1px solid var(--admin-border)', padding: '24px 24px', boxShadow: 'var(--shadow-sm)' }}>
              <div style={{ marginBottom: 20 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 6 }}>
                  <span style={{ fontWeight: 600, color: 'var(--admin-text)' }}>Processing...</span>
                  <span style={{ color: 'var(--admin-muted)' }}>{progressPct}%</span>
                </div>
                <div style={{ height: 6, borderRadius: 3, background: '#e5e7eb', overflow: 'hidden' }}>
                  <div style={{ width: `${progressPct}%`, height: '100%', borderRadius: 3, background: '#4a9eff', transition: 'width .5s' }} />
                </div>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {extractSteps.map((step, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    {step.done ? (
                      <div style={{ width: 20, height: 20, borderRadius: '50%', background: '#d1fae5', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                        <Check size={12} color="#059669" />
                      </div>
                    ) : step.active ? (
                      <div style={{ width: 20, height: 20, borderRadius: '50%', border: '2px solid #4a9eff', background: '#eef4ff', flexShrink: 0 }} />
                    ) : (
                      <div style={{ width: 20, height: 20, borderRadius: '50%', border: '2px solid #e5e7eb', background: '#fff', flexShrink: 0 }} />
                    )}
                    <span style={{ fontSize: 13, fontWeight: step.done || step.active ? 600 : 400, color: step.done ? '#059669' : step.active ? 'var(--admin-text)' : 'var(--admin-muted)' }}>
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

        {/* ── EXTRACTED VIEW ────────────────────────────────────── */}
        {view === 'extracted' && (
          <div>
            <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--admin-muted)', textTransform: 'uppercase', letterSpacing: '.06em', marginBottom: 4 }}>Upload & Extract</div>
            <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: 14, flexWrap: 'wrap', gap: 8 }}>
              <h2 style={{ margin: 0, fontSize: 20, fontWeight: 700, color: 'var(--admin-text)' }}>Extraction Complete</h2>
              <button
                onClick={handleApplyAndContinue}
                disabled={isApplying}
                style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '8px 20px', borderRadius: 7, border: 'none', background: '#32373F', color: '#fff', fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: 'var(--font-sans)', flexShrink: 0 }}
              >
                {isApplying ? 'Applying...' : 'Continue to Full Form'} <ChevronRight size={15} />
              </button>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 14px', borderRadius: 8, background: '#f0fdf4', border: '1px solid #bbf7d0', marginBottom: 14 }}>
              <div style={{ width: 24, height: 24, borderRadius: '50%', background: '#d1fae5', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <Check size={13} color="#059669" />
              </div>
              <div>
                <div style={{ fontSize: 13, fontWeight: 600, color: '#065f46' }}>
                  Extracted {matchedCount} of {totalCount} fields
                </div>
                <div style={{ fontSize: 11, color: '#059669' }}>
                  Review the results below, then continue to the full form.
                </div>
              </div>
            </div>

            <div style={{ background: 'var(--admin-surface)', borderRadius: 10, border: '1px solid var(--admin-border)', overflow: 'hidden', marginBottom: 18, boxShadow: 'var(--shadow-sm)' }}>
              {results.map((r, i) => (
                <div key={r.id} style={{ display: 'flex', alignItems: 'center', padding: '10px 18px', borderBottom: i < results.length - 1 ? '1px solid var(--admin-border)' : 'none', gap: 10, minWidth: 0 }}>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 10, fontWeight: 600, color: 'var(--admin-muted)', textTransform: 'uppercase', letterSpacing: '.04em', marginBottom: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '100%' }}>
                      {r.beo_section || 'General'}
                    </div>
                    <div style={{ fontSize: 13, fontWeight: 500, color: 'var(--admin-text)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {r.item_name}
                      {r.extracted_quantity != null && <span style={{ color: 'var(--admin-muted)', marginLeft: 6 }}>x{r.extracted_quantity}</span>}
                    </div>
                    {r.event_name && <div style={{ fontSize: 10, color: 'var(--admin-dim)', marginTop: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{r.event_name}</div>}
                  </div>
                  <ConfBadge level={BADGE_MAP[r.match_status] || 'manual'} />
                </div>
              ))}
              {results.length === 0 && (
                <div style={{ padding: '24px', textAlign: 'center', fontSize: 13, color: 'var(--admin-muted)' }}>
                  No items were extracted from the document.
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Landing;
