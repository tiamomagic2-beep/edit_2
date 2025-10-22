import { useState, useRef } from 'react';
import { loadPdfDocument, renderPageToDataURL } from '../utils/pdf';

export const usePdfEditor = () => {
  const [pdfDoc, setPdfDoc] = useState<any>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [backgroundImage, setBackgroundImage] = useState<HTMLImageElement | null>(null);
  const [scaleRatio, setScaleRatio] = useState<number | null>(null);
  const [pdfFileName, setPdfFileName] = useState<string>('');
  const containerRef = useRef<HTMLDivElement>(null);

  const handleAddPdf = async (file: File) => {
    const buffer = await file.arrayBuffer();
    const doc = await loadPdfDocument(buffer);
    const pageNum = 1;
    const dataURL = await renderPageToDataURL(doc, pageNum, 1.5);
    const page = await doc.getPage(pageNum);

    const viewport = page.getViewport({ scale: 1 });
    const pdfWidth = viewport.width;
    const pdfHeight = viewport.height;

    const img = new window.Image();
    img.src = dataURL;

    const canvasWidth = containerRef.current?.clientWidth ?? 0;
    const scaleRatio = pdfWidth / canvasWidth;

    // localStorage 저장 로직
    const raw = localStorage.getItem('canvas-project');
    let allData: Record<number, any> = raw ? JSON.parse(raw) : {};
    allData[pageNum] = {
      ...(allData[pageNum] || {}),
      backgroundImageSrc: dataURL,
      scaleRatio,
      pdfWidth,
      pdfHeight,
      textItems: [],
      imageItems: [],
      lastModified: Date.now(),
      version: '1.0.0'
    };
    localStorage.setItem('canvas-project', JSON.stringify(allData));

    // 파일명에서 확장자 제거하여 저장
    const fileName = file.name.replace(/\.pdf$/i, '');
    setPdfFileName(fileName);
    setScaleRatio(scaleRatio);
    setPdfDoc(doc);
    setCurrentPage(pageNum);
    setBackgroundImage(img);
  };

  const handlePrevPage = () => {
    if (pdfDoc && currentPage > 1) setCurrentPage((p) => p - 1);
  };

  const handleNextPage = () => {
    if (pdfDoc && currentPage < pdfDoc.numPages) setCurrentPage((p) => p + 1);
  };

  const handlePageChange = (page: number) => {
    if (pdfDoc && page >= 1 && page <= pdfDoc.numPages) {
      setCurrentPage(page);
    }
  };

  const updateBackgroundImage = async (pageNum: number) => {
    if (!pdfDoc) return;
    const dataURL = await renderPageToDataURL(pdfDoc, pageNum, 1);
    const img = new Image();
    img.src = dataURL;
    img.onload = () => setBackgroundImage(img);
  };

  return {
    pdfDoc,
    currentPage,
    backgroundImage,
    scaleRatio,
    pdfFileName,
    containerRef,
    handleAddPdf,
    handlePrevPage,
    handleNextPage,
    handlePageChange,
    updateBackgroundImage,
    setCurrentPage,
    setScaleRatio
  };
};
