import html2pdf from 'html2pdf.js';

/** Client-side PDF export for a BEO document DOM node. */
export async function downloadBeoAsPdf(elementId: string, filename: string): Promise<void> {
  const el = document.getElementById(elementId);
  if (!el) return;
  const opt = {
    margin: [0.25, 0.35] as [number, number],
    filename,
    image: { type: 'jpeg' as const, quality: 0.95 },
    html2canvas: { scale: 2, useCORS: true },
    jsPDF: { unit: 'in' as const, format: 'letter' as const, orientation: 'portrait' as const },
    pagebreak: { mode: ['css', 'legacy'] as const },
  };
  await html2pdf().set(opt).from(el).save();
}

/** Export a container that stacks one or more BEO document roots (grouped or all events). */
export async function downloadGroupedBeoAsPdf(
  containerElementId: string,
  filename: string,
): Promise<void> {
  return downloadBeoAsPdf(containerElementId, filename);
}
