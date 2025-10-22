import React, { useEffect, useState } from 'react';
import './CustomPage.css';

import CustomButton from '../../components/Common/CustomButton';
import Pagination from '../../components/Common/Pagination';
import CanvasStage from './CanvasStage';
import TextEditorOverlay from './TextEditorOverlay';
import ImageEditorOverlay from './ImageEditorOverlay';
import ActionButtons from './ActionButtons';

import { usePdfEditor } from '../../hooks/usePdfEditor';
import { useCanvasItems } from '../../hooks/useCanvasItems';
import { useOverlayEditor } from '../../hooks/useOverlayEditor';
import { useCanvasStorage } from '../../hooks/useCanvasStorage';

const CustomPage: React.FC = () => {
  // Custom hooks
  const pdfEditor = usePdfEditor();
  const canvasItems = useCanvasItems();
  const overlayEditor = useOverlayEditor();
  const { saveProject, loadProject, isLoading } = useCanvasStorage();

  // PDF 로딩 상태
  const [isPdfLoading, setIsPdfLoading] = useState(true);

  // 페이지 로드 시 자동으로 Mock PDF 로딩
  useEffect(() => {
    loadMockPdf();
  }, []); // 빈 의존성 배열로 컴포넌트 마운트 시 한 번만 실행

  // 페이지 변경 시 상태 관리
  useEffect(() => {
    if (!pdfEditor.pdfDoc) return;

    // 이전 페이지 상태 저장
    canvasItems.savePageState(pdfEditor.currentPage - 1);

    // 임시저장
    if (pdfEditor.scaleRatio != null) {
      saveProject(
        canvasItems.textItems,
        canvasItems.imageItems,
        pdfEditor.currentPage - 1,
        pdfEditor.scaleRatio
      );
    }

    // 새 페이지 상태 로드
    canvasItems.loadPageState(pdfEditor.currentPage);

    // 배경 이미지 업데이트
    pdfEditor.updateBackgroundImage(pdfEditor.currentPage);
  }, [pdfEditor.currentPage, pdfEditor.pdfDoc]);

  // 초기 로드 시 scaleRatio 설정
  useEffect(() => {
    const raw = localStorage.getItem('canvas-project');
    if (raw) {
      const allData = JSON.parse(raw);
      const pageData = allData[pdfEditor.currentPage];
      if (pageData?.scaleRatio != null) {
        pdfEditor.setScaleRatio(pageData.scaleRatio);
      }
    }
  }, []);

  // 핸들러 함수들
  const handleAddText = () => {
    overlayEditor.openTextEditor();
  };

  const handleEditText = () => {
    if (canvasItems.selectedTextItem) {
      overlayEditor.openTextEditor(canvasItems.selectedTextItem);
    }
  };

  const handleDeleteText = () => {
    if (!canvasItems.selectedId) return;
    if (confirm('선택된 텍스트를 삭제하시겠습니까?')) {
      canvasItems.deleteTextItem(canvasItems.selectedId);
    }
  };

  const handleAddImage = () => {
    overlayEditor.selectImageFile((file) => {
      const imageURL = URL.createObjectURL(file);
      overlayEditor.openImageEditor(imageURL);
    });
  };

  const handleEditImage = () => {
    if (canvasItems.selectedImageItem) {
      overlayEditor.openImageEditor(
        canvasItems.selectedImageItem.image.src,
        canvasItems.selectedImageItem
      );
    }
  };

  // 텍스트 선택 관련 핸들러들
  const handleConfirmText = () => {
    // 텍스트 선택 확인 - transformer 해제
    canvasItems.clearSelection();
  };

  const handleCancelText = () => {
    // 텍스트 선택 취소 - transformer 해제
    canvasItems.clearSelection();
  };

  // 자동 PDF 로딩 함수
  const loadMockPdf = async () => {
    try {
      setIsPdfLoading(true);
      const { getMockPdf } = await import('../../mocks/getMockPdf');
      const mockPdf = await getMockPdf();
      pdfEditor.handleAddPdf(mockPdf);
    } catch (error) {
      console.error('Failed to load mock PDF:', error);
      alert('PDF 로딩에 실패했습니다. 다시 시도해주세요.');
    } finally {
      setIsPdfLoading(false);
    }
  };

  const handleSave = () => {
    if (pdfEditor.scaleRatio != null) {
      saveProject(
        canvasItems.textItems,
        canvasItems.imageItems,
        pdfEditor.currentPage,
        pdfEditor.scaleRatio
      );
    }
  };

  const handleLoad = async () => {
    if (canvasItems.textItems.length > 0 || canvasItems.imageItems.length > 0) {
      if (!confirm('현재 작업 내용이 사라집니다. 계속하시겠습니까?')) return;
    }

    const data = await loadProject(pdfEditor.currentPage);
    if (data) {
      canvasItems.setTextItems(data.textItems);
      canvasItems.setImageItems(data.imageItems);
      alert(`페이지 ${pdfEditor.currentPage}이 로드되었습니다!`);
    } else {
      alert(`페이지 ${pdfEditor.currentPage}에 저장된 데이터가 없습니다.`);
    }
  };

  // 텍스트 저장 핸들러
  const handleTextSave = (
    text: string,
    fontSize: number,
    fontFamily: string,
    color: string,
    align: 'left' | 'center' | 'right',
    width: number
  ) => {
    const wrapper = document.querySelector('.canvas-stage-wrapper') as HTMLDivElement | null;
    const stageW =
      wrapper?.clientWidth ??
      pdfEditor.containerRef.current?.clientWidth ??
      pdfEditor.backgroundImage?.width ??
      0;
    const stageH =
      wrapper?.clientHeight ??
      pdfEditor.containerRef.current?.clientHeight ??
      pdfEditor.backgroundImage?.height ??
      0;

    const approxTextH = Math.max(1, Math.round(fontSize * 1.2));
    const centerX = Math.max(0, (stageW - width) / 2);
    const centerY = Math.max(0, (stageH - approxTextH) / 2);

    if (overlayEditor.editingTextTarget) {
      canvasItems.updateTextItem(overlayEditor.editingTextTarget.id, {
        text,
        fontSize,
        fontFamily,
        color,
        align,
        width
      });
    } else {
      canvasItems.addTextItem({
        text,
        x: centerX,
        y: centerY,
        fontSize,
        fontFamily,
        color,
        align,
        width
      });
    }
    overlayEditor.closeTextEditor();
  };

  return (
    <div className="customhome-container">
      {/* 헤더 */}
      <div className="header-container">
        <h2 className="header-title">
          {pdfEditor.pdfFileName || 'PDF Document'}
        </h2>
        {pdfEditor.pdfDoc && (
          <Pagination
            currentPage={pdfEditor.currentPage}
            totalPages={pdfEditor.pdfDoc.numPages}
            onPageChange={pdfEditor.handlePageChange}
            onPrevPage={pdfEditor.handlePrevPage}
            onNextPage={pdfEditor.handleNextPage}
          />
        )}
      </div>

      {/* 캔버스 */}
      <div ref={pdfEditor.containerRef} className="canvas-container">
        {isPdfLoading ? (
          <div style={{ 
            display: 'flex', 
            justifyContent: 'center', 
            alignItems: 'center', 
            height: '360px',
            color: '#666',
            fontSize: '16px'
          }}>
            PDF 로딩 중...
          </div>
        ) : (
          <CanvasStage
            textItems={canvasItems.textItems}
            setTextItems={canvasItems.setTextItems}
            imageItems={canvasItems.imageItems}
            setImageItems={canvasItems.setImageItems}
            selectedId={canvasItems.selectedId}
            setSelectedId={canvasItems.setSelectedId}
            editingId={canvasItems.editingId}
            setEditingId={canvasItems.setEditingId}
            onRequestTextEdit={overlayEditor.openTextEditor}
            onRequestImageEdit={(item) => overlayEditor.openImageEditor(item.image.src, item)}
            backgroundImage={pdfEditor.backgroundImage}
          />
        )}
      </div>

      {/* 액션 버튼들 */}
      <div className="button-container">
        <ActionButtons
          isTextSelected={!!canvasItems.isTextSelected}
          isImageSelected={!!canvasItems.isImageSelected}
          onDeselectAll={canvasItems.clearSelection}
          onEditText={handleEditText}
          onDeleteText={handleDeleteText}
          onEditImage={handleEditImage}
          onAddText={handleAddText}
          onAddImage={handleAddImage}
          onSave={handleSave}
          onLoad={handleLoad}
          isLoading={isLoading}
          onConfirmText={handleConfirmText}
          onCancelText={handleCancelText}
        />

        <div className="action-button-group">
          <CustomButton
            label="데이터 가져오기"
            backgroundColor="#FFFFFF"
            borderColor="#4A9EAF"
            textColor="#4A9EAF"
            onClick={() => console.log('데이터 가져오기')}
          />
          <CustomButton
            label="다음"
            backgroundColor="#4A9EAF"
            borderColor="#4A9EAF"
            textColor="white"
            onClick={() => console.log('다음')}
          />
        </div>
      </div>

      {/* 텍스트 편집 오버레이 */}
      {overlayEditor.isTextEditingOverlay && (
        <TextEditorOverlay
          initialText={overlayEditor.editingTextTarget?.text}
          initialFontSize={overlayEditor.editingTextTarget?.fontSize}
          initialFontFamily={overlayEditor.editingTextTarget?.fontFamily}
          initialColor={overlayEditor.editingTextTarget?.color}
          initialAlign={overlayEditor.editingTextTarget?.align}
          initialWidth={overlayEditor.editingTextTarget?.width ?? 200}
          onCancel={overlayEditor.closeTextEditor}
          onSave={handleTextSave}
          onDelete={() => {
            if (overlayEditor.editingTextTarget) {
              canvasItems.deleteTextItem(overlayEditor.editingTextTarget.id);
            }
            overlayEditor.closeTextEditor();
          }}
        />
      )}

      {/* 이미지 편집 오버레이 */}
      {overlayEditor.isImageEditingOverlay && overlayEditor.imageFileURL && (
        <ImageEditorOverlay
          imageURL={overlayEditor.imageFileURL}
          onCancel={overlayEditor.closeImageEditor}
          onSave={(imageItem) => {
            if (overlayEditor.editingImageTarget) {
              canvasItems.updateImageItem(overlayEditor.editingImageTarget.id, imageItem);
            } else {
              canvasItems.addImageItem(imageItem);
            }
            overlayEditor.closeImageEditor();
          }}
          onDelete={() => {
            if (overlayEditor.editingImageTarget) {
              canvasItems.deleteImageItem(overlayEditor.editingImageTarget.id);
            }
            overlayEditor.closeImageEditor();
          }}
        />
      )}
    </div>
  );
};

export default CustomPage;
