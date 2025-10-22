import { useState, useRef } from 'react';
import { v4 as uuidv4 } from 'uuid';
import type { TextItem, ImageItem } from '../types';

export const useCanvasItems = () => {
  const [textItems, setTextItems] = useState<TextItem[]>([]);
  const [imageItems, setImageItems] = useState<ImageItem[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);

  // 페이지별 아이템 저장
  const itemsByPageRef = useRef<Record<number, { textItems: TextItem[]; imageItems: ImageItem[] }>>(
    {}
  );

  // Undo/Redo 스택
  const [undoStack, setUndoStack] = useState<{ textItems: TextItem[]; imageItems: ImageItem[] }[]>(
    []
  );
  const [redoStack, setRedoStack] = useState<{ textItems: TextItem[]; imageItems: ImageItem[] }[]>(
    []
  );

  const pushUndo = () => {
    setUndoStack((prev) => [...prev, { textItems, imageItems }]);
    setRedoStack([]);
  };

  const handleUndo = () => {
    if (!undoStack.length) return;
    const prev = undoStack[undoStack.length - 1];
    setUndoStack((stack) => stack.slice(0, -1));
    setRedoStack((stack) => [...stack, { textItems, imageItems }]);
    setTextItems(prev.textItems);
    setImageItems(prev.imageItems);
  };

  const handleRedo = () => {
    if (!redoStack.length) return;
    const next = redoStack[redoStack.length - 1];
    setRedoStack((stack) => stack.slice(0, -1));
    setUndoStack((stack) => [...stack, { textItems, imageItems }]);
    setTextItems(next.textItems);
    setImageItems(next.imageItems);
  };

  const addTextItem = (textData: Omit<TextItem, 'id'>) => {
    pushUndo();
    const newItem: TextItem = {
      id: uuidv4(),
      ...textData
    };
    setTextItems((prev) => [...prev, newItem]);
  };

  const updateTextItem = (id: string, updates: Partial<TextItem>) => {
    pushUndo();
    setTextItems((prev) => prev.map((item) => (item.id === id ? { ...item, ...updates } : item)));
  };

  const deleteTextItem = (id: string) => {
    pushUndo();
    setTextItems((prev) => prev.filter((item) => item.id !== id));
    if (selectedId === id) setSelectedId(null);
  };

  const addImageItem = (imageItem: ImageItem) => {
    pushUndo();
    setImageItems((prev) => [...prev, imageItem]);
  };

  const updateImageItem = (id: string, imageItem: ImageItem) => {
    pushUndo();
    setImageItems((prev) => prev.map((item) => (item.id === id ? imageItem : item)));
  };

  const deleteImageItem = (id: string) => {
    pushUndo();
    setImageItems((prev) => prev.filter((item) => item.id !== id));
    if (selectedId === id) setSelectedId(null);
  };

  // 페이지 상태 저장/로드
  const savePageState = (pageNum: number) => {
    itemsByPageRef.current[pageNum] = { textItems, imageItems };
  };

  const loadPageState = (pageNum: number) => {
    const saved = itemsByPageRef.current[pageNum];
    setTextItems(saved?.textItems ?? []);
    setImageItems(saved?.imageItems ?? []);
  };

  const clearSelection = () => setSelectedId(null);

  const isTextSelected = selectedId && textItems.some((item) => item.id === selectedId);
  const isImageSelected = selectedId && imageItems.some((item) => item.id === selectedId);
  const selectedTextItem = textItems.find((item) => item.id === selectedId);
  const selectedImageItem = imageItems.find((item) => item.id === selectedId);

  return {
    // State
    textItems,
    imageItems,
    selectedId,
    editingId,
    undoStack,
    redoStack,
    itemsByPageRef,

    // Setters (필요한 경우)
    setTextItems,
    setImageItems,
    setSelectedId,
    setEditingId,

    // Actions
    pushUndo,
    handleUndo,
    handleRedo,
    addTextItem,
    updateTextItem,
    deleteTextItem,
    addImageItem,
    updateImageItem,
    deleteImageItem,
    savePageState,
    loadPageState,
    clearSelection,

    // Computed values
    isTextSelected,
    isImageSelected,
    selectedTextItem,
    selectedImageItem
  };
};
