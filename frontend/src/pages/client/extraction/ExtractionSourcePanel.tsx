import React, { useEffect, useMemo, useState } from 'react';
import { useDraggable } from '@dnd-kit/core';
import DOMPurify from 'dompurify';
import { GripVertical } from 'lucide-react';
import mammoth from 'mammoth';
import * as XLSX from 'xlsx';

type SourceLineDraggableProps = {
  text: string;
  index: number;
  isHighlighted: boolean;
};

const SourceLineDraggable: React.FC<SourceLineDraggableProps> = ({ text, index, isHighlighted }) => {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: `source-line-${index}`,
    data: { type: 'source-line', text, lineIndex: index },
  });

  return (
    <div
      ref={setNodeRef}
      {...listeners}
      {...attributes}
      title={text.length > 80 ? text : undefined}
      style={{
        display: 'flex',
        alignItems: 'flex-start',
        gap: 4,
        padding: '2px 4px',
        marginBottom: 1,
        cursor: 'grab',
        opacity: isDragging ? 0.5 : 1,
        background: isHighlighted ? 'rgba(234, 179, 8, 0.18)' : 'transparent',
        borderRadius: 3,
        borderLeft: isHighlighted ? '2px solid #ca8a04' : '2px solid transparent',
      }}
    >
      <GripVertical
        size={12}
        style={{ flexShrink: 0, marginTop: 2, color: 'var(--admin-muted)', opacity: 0.6 }}
      />
      <span
        style={{
          flex: 1,
          minWidth: 0,
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
        }}
      >
        {text}
      </span>
    </div>
  );
};

function parseSourceLines(sourceText: string): { text: string; index: number }[] {
  const lines = sourceText.split('\n');
  const out: { text: string; index: number }[] = [];
  for (let i = 0; i < lines.length; i++) {
    const t = lines[i].trim();
    if (t.length >= 2) out.push({ text: lines[i].trimEnd() || t, index: i });
  }
  return out;
}

type PreviewTab = 'text' | 'pdf' | 'excel' | 'word';

function isExcelFileName(name: string): boolean {
  return name.endsWith('.xlsx') || name.endsWith('.xls');
}

function isWordFileName(name: string): boolean {
  return name.endsWith('.docx');
}

const previewPanelStyle: React.CSSProperties = {
  flex: 1,
  minHeight: 0,
  overflow: 'auto',
  padding: 8,
};

const previewMessageStyle: React.CSSProperties = {
  flex: 1,
  display: 'grid',
  placeItems: 'center',
  color: 'var(--admin-muted)',
  font: '400 12px/1 var(--font-sans)',
};

type Props = {
  sourceText: string;
  highlightSnippet: string | null;
  sourceFileUrl?: string | null;
  originalFileName?: string | null;
};

const tabBtnStyle = (active: boolean): React.CSSProperties => ({
  padding: '3px 8px',
  borderRadius: 4,
  border: `1px solid ${active ? 'var(--accent-blue)' : 'var(--admin-border)'}`,
  background: active ? 'rgba(74, 158, 255, 0.12)' : 'var(--admin-bg)',
  color: active ? 'var(--accent-blue)' : 'var(--admin-muted)',
  font: '500 10px/1 var(--font-sans)',
  cursor: 'pointer',
});

const ExtractionSourcePanel: React.FC<Props> = ({
  sourceText,
  highlightSnippet,
  sourceFileUrl,
  originalFileName,
}) => {
  const lines = useMemo(() => parseSourceLines(sourceText || ''), [sourceText]);
  const showPdfTab = useMemo(() => {
    if (!sourceFileUrl) return false;
    const name = (originalFileName || '').toLowerCase();
    return name.endsWith('.pdf');
  }, [sourceFileUrl, originalFileName]);

  const showExcelTab = useMemo(() => {
    if (!sourceFileUrl) return false;
    return isExcelFileName((originalFileName || '').toLowerCase());
  }, [sourceFileUrl, originalFileName]);

  const showWordTab = useMemo(() => {
    if (!sourceFileUrl) return false;
    return isWordFileName((originalFileName || '').toLowerCase());
  }, [sourceFileUrl, originalFileName]);

  const showFilePreviewTabs = showPdfTab || showExcelTab || showWordTab;

  const [activeTab, setActiveTab] = useState<PreviewTab>('text');
  const [pdfBlobUrl, setPdfBlobUrl] = useState<string | null>(null);
  const [pdfLoadError, setPdfLoadError] = useState(false);
  const [pdfLoading, setPdfLoading] = useState(false);
  const [excelPreviewHtml, setExcelPreviewHtml] = useState<string | null>(null);
  const [excelLoadError, setExcelLoadError] = useState(false);
  const [excelLoading, setExcelLoading] = useState(false);
  const [wordPreviewHtml, setWordPreviewHtml] = useState<string | null>(null);
  const [wordLoadError, setWordLoadError] = useState(false);
  const [wordLoading, setWordLoading] = useState(false);

  useEffect(() => {
    if (activeTab !== 'pdf' || !showPdfTab || !sourceFileUrl) {
      setPdfBlobUrl(null);
      setPdfLoadError(false);
      setPdfLoading(false);
      return;
    }

    let cancelled = false;
    let objectUrl: string | null = null;
    setPdfLoading(true);
    setPdfLoadError(false);

    fetch(sourceFileUrl)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.blob();
      })
      .then((blob) => {
        if (cancelled) return;
        objectUrl = URL.createObjectURL(blob);
        setPdfBlobUrl(objectUrl);
      })
      .catch(() => {
        if (!cancelled) setPdfLoadError(true);
      })
      .finally(() => {
        if (!cancelled) setPdfLoading(false);
      });

    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [activeTab, showPdfTab, sourceFileUrl]);

  useEffect(() => {
    if (activeTab !== 'excel' || !showExcelTab || !sourceFileUrl) {
      setExcelPreviewHtml(null);
      setExcelLoadError(false);
      setExcelLoading(false);
      return;
    }

    let cancelled = false;
    setExcelLoading(true);
    setExcelLoadError(false);

    fetch(sourceFileUrl)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.arrayBuffer();
      })
      .then((buffer) => {
        if (cancelled) return;
        const workbook = XLSX.read(buffer, { type: 'array' });
        const sheetName = workbook.SheetNames[0];
        if (!sheetName) throw new Error('No sheets');
        const sheet = workbook.Sheets[sheetName];
        setExcelPreviewHtml(XLSX.utils.sheet_to_html(sheet));
      })
      .catch(() => {
        if (!cancelled) setExcelLoadError(true);
      })
      .finally(() => {
        if (!cancelled) setExcelLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [activeTab, showExcelTab, sourceFileUrl]);

  useEffect(() => {
    if (activeTab !== 'word' || !showWordTab || !sourceFileUrl) {
      setWordPreviewHtml(null);
      setWordLoadError(false);
      setWordLoading(false);
      return;
    }

    let cancelled = false;
    setWordLoading(true);
    setWordLoadError(false);

    fetch(sourceFileUrl)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.arrayBuffer();
      })
      .then(async (buffer) => {
        if (cancelled) return;
        const { value } = await mammoth.convertToHtml({ arrayBuffer: buffer });
        setWordPreviewHtml(DOMPurify.sanitize(value));
      })
      .catch(() => {
        if (!cancelled) setWordLoadError(true);
      })
      .finally(() => {
        if (!cancelled) setWordLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [activeTab, showWordTab, sourceFileUrl]);

  return (
    <div
      style={{
        flex: '0 0 45%',
        minWidth: 280,
        display: 'flex',
        flexDirection: 'column',
        borderRight: '1px solid var(--admin-border)',
        minHeight: 0,
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 8,
          padding: '5px 8px',
          borderBottom: '1px solid var(--admin-border)',
          flexShrink: 0,
        }}
      >
        <span
          style={{
            font: '600 10px/1 var(--font-mono)',
            textTransform: 'uppercase',
            letterSpacing: '.1em',
            color: 'var(--admin-muted)',
          }}
        >
          Source document
        </span>
        {showFilePreviewTabs ? (
          <div style={{ display: 'flex', gap: 4, flexShrink: 0 }}>
            <button type="button" style={tabBtnStyle(activeTab === 'text')} onClick={() => setActiveTab('text')}>
              Text
            </button>
            {showPdfTab ? (
              <button type="button" style={tabBtnStyle(activeTab === 'pdf')} onClick={() => setActiveTab('pdf')}>
                PDF
              </button>
            ) : null}
            {showExcelTab ? (
              <button type="button" style={tabBtnStyle(activeTab === 'excel')} onClick={() => setActiveTab('excel')}>
                Excel
              </button>
            ) : null}
            {showWordTab ? (
              <button type="button" style={tabBtnStyle(activeTab === 'word')} onClick={() => setActiveTab('word')}>
                Word
              </button>
            ) : null}
          </div>
        ) : null}
      </div>
      {activeTab === 'pdf' && showPdfTab ? (
        pdfLoading ? (
          <div style={{ flex: 1, display: 'grid', placeItems: 'center', color: 'var(--admin-muted)', font: '400 12px/1 var(--font-sans)' }}>
            Loading PDF…
          </div>
        ) : pdfLoadError || !pdfBlobUrl ? (
          <div style={{ flex: 1, display: 'grid', placeItems: 'center', color: 'var(--admin-muted)', font: '400 12px/1 var(--font-sans)', padding: 16, textAlign: 'center' }}>
            Could not load PDF preview. Use the Text tab or download the original from source history.
          </div>
        ) : (
          <iframe
            title="Source document PDF"
            src={pdfBlobUrl}
            style={{ flex: 1, border: 'none', minHeight: 0, width: '100%' }}
          />
        )
      ) : activeTab === 'excel' && showExcelTab ? (
        excelLoading ? (
          <div style={{ ...previewMessageStyle }}>Loading Excel preview…</div>
        ) : excelLoadError || !excelPreviewHtml ? (
          <div style={{ ...previewMessageStyle, padding: 16, textAlign: 'center' }}>
            Could not load Excel preview. Use the Text tab or download the original from source history.
          </div>
        ) : (
          <div
            style={{
              ...previewPanelStyle,
              font: '400 11px/1.4 var(--font-sans)',
              color: 'var(--admin-text)',
            }}
            className="extraction-excel-preview"
            dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(excelPreviewHtml) }}
          />
        )
      ) : activeTab === 'word' && showWordTab ? (
        wordLoading ? (
          <div style={{ ...previewMessageStyle }}>Loading Word preview…</div>
        ) : wordLoadError || !wordPreviewHtml ? (
          <div style={{ ...previewMessageStyle, padding: 16, textAlign: 'center' }}>
            Could not load Word preview. Use the Text tab or download the original from source history.
          </div>
        ) : (
          <div
            style={{
              ...previewPanelStyle,
              font: '400 11px/1.45 var(--font-sans)',
              color: 'var(--admin-text)',
            }}
            className="extraction-word-preview"
            dangerouslySetInnerHTML={{ __html: wordPreviewHtml }}
          />
        )
      ) : (
        <div
          style={{
            flex: 1,
            margin: 0,
            padding: 8,
            overflow: 'auto',
            font: '400 11px/1.45 var(--font-mono)',
            color: 'var(--admin-text)',
            minHeight: 0,
          }}
        >
          {lines.length === 0 ? (
            <span style={{ color: 'var(--admin-muted)' }}>(No document text available)</span>
          ) : (
            lines.map(({ text, index }) => {
              const isHighlighted =
                Boolean(highlightSnippet) &&
                (text.includes(highlightSnippet!) || highlightSnippet!.includes(text.trim()));
              return (
                <SourceLineDraggable key={index} text={text} index={index} isHighlighted={isHighlighted} />
              );
            })
          )}
        </div>
      )}
    </div>
  );
};

export default ExtractionSourcePanel;
