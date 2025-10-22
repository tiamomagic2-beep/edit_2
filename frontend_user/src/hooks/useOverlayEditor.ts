import { useState } from 'react';
import type { TextItem, ImageItem } from '../types';

export const useOverlayEditor = () => {
  // Text Editor Overlay
  const [isTextEditingOverlay, setIsTextEditingOverlay] = useState(false);
  const [editingTextTarget, setEditingTextTarget] = useState<TextItem | null>(null);

  // Image Editor Overlay
  const [isImageEditingOverlay, setIsImageEditingOverlay] = useState(false);
  const [imageFileURL, setImageFileURL] = useState<string | null>(null);
  const [editingImageTarget, setEditingImageTarget] = useState<ImageItem | null>(null);

  const openTextEditor = (target: TextItem | null = null) => {
    setEditingTextTarget(target);
    setIsTextEditingOverlay(true);
  };

  const closeTextEditor = () => {
    setEditingTextTarget(null);
    setIsTextEditingOverlay(false);
  };

  const openImageEditor = (imageURL: string, target: ImageItem | null = null) => {
    setImageFileURL(imageURL);
    setEditingImageTarget(target);
    setIsImageEditingOverlay(true);
  };

  const closeImageEditor = () => {
    setIsImageEditingOverlay(false);
    setImageFileURL(null);
    setEditingImageTarget(null);
  };

  // 파일 선택 헬퍼
  const selectImageFile = (callback: (file: File) => void) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (file) callback(file);
    };
    input.click();
  };

  const selectPdfFile = (callback: (file: File) => void) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'application/pdf';
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (file) callback(file);
    };
    input.click();
  };

  return {
    // Text Editor State
    isTextEditingOverlay,
    editingTextTarget,
    openTextEditor,
    closeTextEditor,

    // Image Editor State
    isImageEditingOverlay,
    imageFileURL,
    editingImageTarget,
    openImageEditor,
    closeImageEditor,

    // File Selection Helpers
    selectImageFile,
    selectPdfFile
  };
};
