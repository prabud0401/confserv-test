import React, { useRef, useEffect, useState } from 'react';

type Props = {
  trigger: React.ReactNode;
  children: React.ReactNode;
  width?: number;
  align?: 'left' | 'right';
};

export const FilterPopover: React.FC<Props> = ({
  trigger,
  children,
  width = 380,
  align = 'right',
}) => {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <div onClick={() => setOpen((v) => !v)}>{trigger}</div>
      {open && (
        <div
          className="absolute z-50 mt-1 rounded-lg p-5 space-y-4"
          style={{
            width,
            [align === 'right' ? 'right' : 'left']: 0,
            background: 'var(--admin-surface)',
            border: '1px solid var(--admin-border)',
            boxShadow: 'var(--shadow-lg)',
          }}
        >
          {children}
        </div>
      )}
    </div>
  );
};
