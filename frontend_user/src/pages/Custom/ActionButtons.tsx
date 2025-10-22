import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface ActionButtonsProps {
  isTextSelected: boolean;
  isImageSelected: boolean;
  onDeselectAll: () => void;
  onEditText: () => void;
  onDeleteText: () => void;
  onEditImage: () => void;
  onAddText: () => void;
  onAddImage: () => void;
  onSave: () => void;
  onLoad: () => void;
  isLoading: boolean;
  onConfirmText?: () => void;
  onCancelText?: () => void;
}

const ActionButtons: React.FC<ActionButtonsProps> = ({
  isTextSelected,
  isImageSelected,
  onDeselectAll,
  onEditText,
  onDeleteText,
  onEditImage,
  onAddText,
  onAddImage,
  onSave,
  onLoad,
  isLoading,
  onConfirmText,
  onCancelText
}) => {
  // 텍스트가 선택된 경우
  if (isTextSelected) {
    return (
      <AnimatePresence mode="wait">
        <motion.div
          key="text-selected"
          className="circle-button-group"
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.2, ease: "easeOut" }}
        >
          <button className="circle-button" onClick={onConfirmText}>
            <span style={{ fontSize: '12px', fontWeight: 'bold' }}>✓</span>
          </button>
          <button className="circle-button" onClick={onEditText}>
            <img src="/assets/icon-edit.svg" alt="수정" />
          </button>
          <button className="circle-button" onClick={onCancelText}>
            <span style={{ fontSize: '12px', fontWeight: 'bold' }}>✕</span>
          </button>
        </motion.div>
      </AnimatePresence>
    );
  }

  // 이미지가 선택된 경우
  if (isImageSelected) {
    return (
      <AnimatePresence mode="wait">
        <motion.div
          key="image-selected"
          className="circle-button-group"
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.2, ease: "easeOut" }}
        >
          <button className="circle-button" onClick={onDeselectAll}>
            <img src="/assets/icon-deselect.svg" alt="off" />
          </button>
          <button className="circle-button" onClick={onEditImage}>
            <img src="/assets/icon-edit.svg" alt="edit" />
          </button>
        </motion.div>
      </AnimatePresence>
    );
  }

  // 기본 상태 (아무것도 선택되지 않은 경우)
  return (
    <AnimatePresence mode="wait">
      <motion.div
        key="default"
        className="circle-button-group"
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: -20 }}
        transition={{ duration: 0.2, ease: "easeOut" }}
      >
        <button className="circle-button" onClick={onAddText}>
          <img src="/assets/icon-text.svg" alt="텍스트 추가" />
        </button>
        <button className="circle-button" onClick={onAddImage}>
          <img src="/assets/icon-image.svg" alt="이미지 추가" />
        </button>
        <button className="circle-button" onClick={onSave} disabled={isLoading}>
          <img src="/assets/icon-save.png" alt="save" />
        </button>
        <button className="circle-button" onClick={onLoad} disabled={isLoading}>
          <img src="/assets/icon-load.png" alt="load" />
        </button>
      </motion.div>
    </AnimatePresence>
  );
};

export default ActionButtons;
