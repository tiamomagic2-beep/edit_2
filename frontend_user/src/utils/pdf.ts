// src/utils/pdf.ts
import { GlobalWorkerOptions } from 'pdfjs-dist/build/pdf';
import pdfWorker from 'pdfjs-dist/build/pdf.worker.mjs?url';
import * as pdfjsLib from 'pdfjs-dist/build/pdf';

// 워커 스크립트 설정 (한 번만 실행)
GlobalWorkerOptions.workerSrc = pdfWorker;

/** PDFDocumentProxy 반환 (타입은 any로 처리) */
export async function loadPdfDocument(src: string | ArrayBuffer | Uint8Array): Promise<any> {
  const loadingTask =
    typeof src === 'string'
      ? pdfjsLib.getDocument({ url: src })
      : pdfjsLib.getDocument({ data: src });
  return await loadingTask.promise;
}

/** 페이지를 렌더링해 PNG Data URL로 반환 */
export async function renderPageToDataURL(
  pdfDoc: any,
  pageNumber: number,
  scale = 1.5
): Promise<string> {
  const page = await pdfDoc.getPage(pageNumber);
  const viewport = page.getViewport({ scale });
  const canvas = document.createElement('canvas');
  canvas.width = Math.floor(viewport.width);
  canvas.height = Math.floor(viewport.height);
  const ctx = canvas.getContext('2d')!;
  await page.render({ canvasContext: ctx, viewport }).promise;
  return canvas.toDataURL('image/png');
}
