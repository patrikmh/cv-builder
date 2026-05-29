import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import { CVProjectState } from '../types/cv-state';

/**
 * Export the CV canvas to a multi-page A4 PDF with component-aware page breaks.
 * No component is ever split across pages.
 */
export async function exportToPDF(state: CVProjectState): Promise<void> {
  const canvasEl = document.getElementById('cv-canvas');
  if (!canvasEl) {
    alert('Canvas not found. Make sure the CV is visible.');
    return;
  }

  // Enter preview mode to hide editor chrome
  document.body.classList.add('preview-mode');

  // Show a brief "generating" state
  const originalCursor = document.body.style.cursor;
  document.body.style.cursor = 'wait';

  try {
    // Capture the canvas as an image
    const fullCanvas = await html2canvas(canvasEl, {
      scale: 2, // Higher quality
      useCORS: true,
      logging: false,
      backgroundColor: '#ffffff',
    });

    const canvasWidth = fullCanvas.width;
    const canvasHeight = fullCanvas.height;

    // A4 dimensions in mm
    const pageWidthMm = 210;
    const pageHeightMm = 297;

    // Scale factor: pixels per mm
    const pxPerMm = canvasWidth / pageWidthMm;
    const pageHeightPx = pageHeightMm * pxPerMm;

    // Measure all component elements inside the canvas
    const canvasRect = canvasEl.getBoundingClientRect();
    const compElements = canvasEl.querySelectorAll('.canvas-component');
    const componentBounds: { top: number; bottom: number }[] = [];

    for (const el of compElements) {
      const rect = el.getBoundingClientRect();
      const top = (rect.top - canvasRect.top) * 2; // scale 2
      const bottom = (rect.bottom - canvasRect.top) * 2;
      componentBounds.push({ top, bottom });
    }

    // Calculate component-aware page break points
    const pageBreaks: number[] = [0];
    let currentPageTop = 0;

    while (currentPageTop < canvasHeight) {
      const hardPageEnd = currentPageTop + pageHeightPx;
      let bestBreak = hardPageEnd;

      // Find the last component that starts on this page and fits entirely
      let lastFittingComponentEnd = currentPageTop;
      for (const bound of componentBounds) {
        if (bound.top >= currentPageTop && bound.top < hardPageEnd) {
          // Component starts on this page
          if (bound.bottom <= hardPageEnd) {
            // Component fits entirely — candidate for break
            lastFittingComponentEnd = Math.max(lastFittingComponentEnd, bound.bottom);
          }
        }
      }

      // If we found at least one component that fits entirely, break after it
      if (lastFittingComponentEnd > currentPageTop) {
        bestBreak = lastFittingComponentEnd;
      }

      // If no component fits entirely and there are components that start on this page,
      // push the break to after the first component (single-component page)
      if (lastFittingComponentEnd === currentPageTop) {
        let firstComponentEnd = currentPageTop;
        for (const bound of componentBounds) {
          if (bound.top >= currentPageTop && bound.top < hardPageEnd) {
            firstComponentEnd = Math.max(firstComponentEnd, bound.bottom);
            break;
          }
        }
        if (firstComponentEnd > currentPageTop) {
          bestBreak = firstComponentEnd;
        }
      }

      bestBreak = Math.min(bestBreak, canvasHeight);
      pageBreaks.push(bestBreak);
      currentPageTop = bestBreak;
    }

    const pdf = new jsPDF('p', 'mm', 'a4');

    for (let i = 0; i < pageBreaks.length - 1; i++) {
      const pageStart = pageBreaks[i];
      const pageEnd = pageBreaks[i + 1];
      const pageHeightPxActual = pageEnd - pageStart;

      // Create a canvas for this page
      const pageCanvas = document.createElement('canvas');
      pageCanvas.width = canvasWidth;
      pageCanvas.height = pageHeightPx;
      const ctx = pageCanvas.getContext('2d');
      if (!ctx) continue;

      // Fill white background
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, pageCanvas.width, pageCanvas.height);

      // Draw the portion of the full canvas into this page
      ctx.drawImage(
        fullCanvas,
        0, pageStart,
        canvasWidth, pageHeightPxActual,
        0, 0,
        canvasWidth, pageHeightPxActual,
      );

      // Convert to image and add to PDF
      const imgData = pageCanvas.toDataURL('image/png');
      if (i > 0) pdf.addPage();
      pdf.addImage(imgData, 'PNG', 0, 0, pageWidthMm, pageHeightMm);
    }

    // Save
    const filename = `${state.name || 'cv'}.pdf`;
    pdf.save(filename);
  } catch (error) {
    console.error('PDF export failed:', error);
    alert('Failed to export PDF. Check the console for details.');
  } finally {
    document.body.style.cursor = originalCursor;
    document.body.classList.remove('preview-mode');
  }
}
