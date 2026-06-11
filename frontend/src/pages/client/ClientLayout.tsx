import React, { useState, useCallback, useRef, useEffect } from 'react';
import { Outlet, useParams } from 'react-router-dom';
import { useGetPortalBookingQuery, useVerifyPortalOtpMutation } from '@/services/bookingEventsApi';
import { PortalProvider } from './PortalContext';
import type { PortalBookingPayload } from '@/types/bookingMirror';
import { ShieldCheck, AlertCircle } from 'lucide-react';

function isOtpGate(data: unknown): boolean {
  return (
    !!data &&
    typeof data === 'object' &&
    'otp_required' in data &&
    (data as { otp_required: boolean }).otp_required === true
  );
}

const OTP_CODE_LENGTH = 6;

const OtpVerifyScreen: React.FC<{ sessionToken: string }> = ({ sessionToken }) => {
  const [digits, setDigits] = useState<string[]>(Array(OTP_CODE_LENGTH).fill(''));
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);
  const [verifyOtp, { isLoading }] = useVerifyPortalOtpMutation();
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    inputRefs.current[0]?.focus();
  }, []);

  const handleChange = useCallback((idx: number, value: string) => {
    const digit = value.replace(/\D/g, '').slice(-1);
    setDigits((prev) => {
      const next = [...prev];
      next[idx] = digit;
      return next;
    });
    setErrorMsg('');
    if (digit && idx < OTP_CODE_LENGTH - 1) {
      inputRefs.current[idx + 1]?.focus();
    }
  }, []);

  const handleKeyDown = useCallback(
    (idx: number, e: React.KeyboardEvent) => {
      if (e.key === 'Backspace' && !digits[idx] && idx > 0) {
        inputRefs.current[idx - 1]?.focus();
      }
    },
    [digits],
  );

  const handlePaste = useCallback((e: React.ClipboardEvent) => {
    e.preventDefault();
    const text = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, OTP_CODE_LENGTH);
    if (!text) return;
    const next = Array(OTP_CODE_LENGTH).fill('');
    for (let i = 0; i < text.length; i++) next[i] = text[i];
    setDigits(next);
    setErrorMsg('');
    const focusIdx = Math.min(text.length, OTP_CODE_LENGTH - 1);
    inputRefs.current[focusIdx]?.focus();
  }, []);

  const handleSubmit = useCallback(async () => {
    const code = digits.join('');
    if (code.length !== OTP_CODE_LENGTH) {
      setErrorMsg('Please enter the full 6-digit code.');
      return;
    }
    try {
      const result = await verifyOtp({ sessionToken, code }).unwrap();
      if (!result.verified) {
        setErrorMsg(result.error || 'Verification failed.');
      }
    } catch (err: any) {
      setErrorMsg(err?.data?.detail || err?.message || 'Verification failed.');
    }
  }, [digits, sessionToken, verifyOtp]);

  const isFull = digits.every((d) => d !== '');

  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'var(--admin-bg)',
        fontFamily: 'var(--font-sans)',
        padding: 24,
      }}
    >
      <div style={{ width: 400, textAlign: 'center' }}>
        <div
          style={{
            width: 56,
            height: 56,
            borderRadius: 14,
            background: '#eef4ff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 16px',
          }}
        >
          <ShieldCheck size={28} color="#4a9eff" />
        </div>
        <h1 style={{ fontSize: 22, fontWeight: 700, color: 'var(--admin-text)', margin: '0 0 6px' }}>
          Verify Your Identity
        </h1>
        <p style={{ margin: '0 0 24px', fontSize: 14, color: 'var(--admin-muted)', lineHeight: 1.5 }}>
          Enter the 6-digit code sent to your email to access the portal.
        </p>

        {errorMsg && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 6,
              padding: '8px 14px',
              borderRadius: 8,
              background: '#fef2f2',
              border: '1px solid #fecaca',
              marginBottom: 16,
              fontSize: 13,
              color: '#dc2626',
            }}
          >
            <AlertCircle size={14} />
            {errorMsg}
          </div>
        )}

        <div
          style={{ display: 'flex', gap: 8, justifyContent: 'center', marginBottom: 20 }}
          onPaste={handlePaste}
        >
          {digits.map((d, i) => (
            <input
              key={i}
              ref={(el) => {
                inputRefs.current[i] = el;
              }}
              type="text"
              inputMode="numeric"
              maxLength={1}
              value={d}
              onChange={(e) => handleChange(i, e.target.value)}
              onKeyDown={(e) => handleKeyDown(i, e)}
              style={{
                width: 48,
                height: 56,
                textAlign: 'center',
                fontSize: 22,
                fontWeight: 700,
                fontFamily: 'var(--font-mono)',
                borderRadius: 10,
                border: errorMsg ? '2px solid #fca5a5' : '2px solid var(--admin-border)',
                background: 'var(--admin-surface)',
                color: 'var(--admin-text)',
                outline: 'none',
                transition: 'border-color .15s',
              }}
              onFocus={(e) => {
                e.target.style.borderColor = '#4a9eff';
              }}
              onBlur={(e) => {
                e.target.style.borderColor = errorMsg ? '#fca5a5' : 'var(--admin-border)';
              }}
            />
          ))}
        </div>

        <button
          onClick={handleSubmit}
          disabled={!isFull || isLoading}
          style={{
            width: '100%',
            padding: '12px 24px',
            borderRadius: 8,
            border: 'none',
            background: isFull && !isLoading ? '#4a9eff' : '#94a3b8',
            color: '#fff',
            fontSize: 14,
            fontWeight: 600,
            cursor: isFull && !isLoading ? 'pointer' : 'not-allowed',
            fontFamily: 'var(--font-sans)',
            transition: 'background .15s',
          }}
        >
          {isLoading ? 'Verifying...' : 'Verify Code'}
        </button>

        <p style={{ marginTop: 16, fontSize: 12, color: 'var(--admin-dim)', lineHeight: 1.5 }}>
          Didn&apos;t receive the code? Check your spam folder or contact your coordinator for a new
          link.
        </p>
      </div>
    </div>
  );
};

const ClientLayout: React.FC = () => {
  const { sessionToken = '' } = useParams<{ sessionToken: string }>();
  const { data, isLoading, isError, error } = useGetPortalBookingQuery(sessionToken, {
    skip: !sessionToken,
  });

  if (!sessionToken) {
    return (
      <div
        style={{
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontFamily: 'var(--font-sans)',
          color: 'var(--admin-muted)',
        }}
      >
        Invalid link.
      </div>
    );
  }

  if (isLoading) {
    return (
      <div
        style={{
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontFamily: 'var(--font-sans)',
          color: 'var(--admin-muted)',
        }}
      >
        <div style={{ textAlign: 'center' }}>
          <div
            style={{
              width: 36,
              height: 36,
              border: '3px solid var(--admin-border)',
              borderTopColor: '#4a9eff',
              borderRadius: '50%',
              animation: 'spin 1s linear infinite',
              margin: '0 auto 14px',
            }}
          />
          Loading your event portal&hellip;
        </div>
      </div>
    );
  }

  if (isError || !data) {
    const msg =
      error &&
      'data' in error &&
      error.data &&
      typeof error.data === 'object' &&
      'detail' in error.data
        ? String((error.data as { detail?: unknown }).detail)
        : 'This portal link is not valid or has expired.';
    return (
      <div
        style={{
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontFamily: 'var(--font-sans)',
          padding: 24,
        }}
      >
        <div style={{ maxWidth: 420, textAlign: 'center', color: 'var(--admin-text)' }}>
          <h1 style={{ fontSize: 18, margin: '0 0 8px' }}>Unable to load portal</h1>
          <p style={{ margin: 0, color: 'var(--admin-muted)', fontSize: 14 }}>{msg}</p>
        </div>
      </div>
    );
  }

  if (isOtpGate(data)) {
    return <OtpVerifyScreen sessionToken={sessionToken} />;
  }

  const portalData = data as PortalBookingPayload;

  return (
    <PortalProvider
      booking={portalData.booking}
      events={portalData.events}
      items={portalData.items}
      property={portalData.property_detail}
      documentSections={portalData.document_sections ?? []}
      sessionToken={sessionToken}
      job={portalData.job}
    >
      <div style={{ minHeight: '100vh', background: 'var(--admin-bg)', fontFamily: 'var(--font-sans)' }}>
        <Outlet />
      </div>
    </PortalProvider>
  );
};

export default ClientLayout;
