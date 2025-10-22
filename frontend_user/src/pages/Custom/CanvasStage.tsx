import React, { useEffect, useRef, useState } from 'react';
import { Stage, Layer, Transformer, Image as KonvaImage } from 'react-konva';
import Konva from 'konva';
import type { TextItem, ImageItem } from '../../types';
import CanvasTextItem from './CanvasTextItem';
import CanvasImageItem from './CanvasImageItem';

type Props = {
  textItems: TextItem[];
  setTextItems: React.Dispatch<React.SetStateAction<TextItem[]>>;
  imageItems: ImageItem[];
  setImageItems: React.Dispatch<React.SetStateAction<ImageItem[]>>;
  selectedId: string | null;
  setSelectedId: React.Dispatch<React.SetStateAction<string | null>>;
  editingId: string | null;
  setEditingId: React.Dispatch<React.SetStateAction<string | null>>;
  onRequestTextEdit: (item: TextItem) => void;
  onRequestImageEdit: (item: ImageItem) => void;
  backgroundImage: HTMLImageElement | null;
  forcedStageSize?: { width: number; height: number };
  readOnly?: boolean;
};

const CanvasStage: React.FC<Props> = ({
  textItems,
  setTextItems,
  imageItems,
  setImageItems,
  selectedId,
  setSelectedId,
  editingId,
  setEditingId,
  onRequestTextEdit,
  onRequestImageEdit,
  forcedStageSize,
  backgroundImage,
  readOnly = false
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const transformerRef = useRef<Konva.Transformer>(null);

  // ✅ 텍스트 선택 ref는 Group 기준으로 변경
  const selectedTextRef = useRef<Konva.Group>(null);
  const selectedImageRef = useRef<Konva.Image>(null);
  const backgroundRef = useRef<Konva.Image>(null);

  const [stageSize, setStageSize] = useState({ width: 360, height: 500 });

  useEffect(() => {
    if (forcedStageSize) {
      setStageSize(forcedStageSize); // 프리뷰: 원본 크기 고정
      return;
    }
    const updateSize = () => {
      if (containerRef.current) {
        const { clientWidth, clientHeight } = containerRef.current;
        setStageSize({ width: clientWidth, height: clientHeight });
      }
    };
    updateSize();
    window.addEventListener('resize', updateSize);
    return () => window.removeEventListener('resize', updateSize);
  }, [forcedStageSize]);

  // 선택된 노드에 Transformer 부착
  useEffect(() => {
    if (readOnly) return;
    const tr = transformerRef.current;
    if (!tr) return;

    const nodes: Konva.Node[] = [];
    if (selectedId) {
      const isText = textItems.some((t) => t.id === selectedId);
      const isImage = imageItems.some((i) => i.id === selectedId);

      if (isText && selectedTextRef.current) nodes.push(selectedTextRef.current);
      else if (isImage && selectedImageRef.current) nodes.push(selectedImageRef.current);
    }
    tr.nodes(nodes);
    tr.getLayer()?.batchDraw();
  }, [selectedId, textItems, imageItems, editingId, readOnly]);

  // 배경 필터 예시
  useEffect(() => {
    if (backgroundRef.current) {
      backgroundRef.current.cache();
      backgroundRef.current.filters([Konva.Filters.Pixelate]);
      backgroundRef.current.pixelSize(3);
    }
  }, [backgroundImage]);

  const handleStageClick = (e: Konva.KonvaEventObject<MouseEvent>) => {
    const clickedOnEmpty = e.target === e.target.getStage();
    if (clickedOnEmpty && !readOnly) {
      setSelectedId(null);
      setEditingId(null);
    }
  };

  return (
    <div className="canvas-stage-wrapper" ref={containerRef}>
      <Stage
        width={stageSize.width}
        height={stageSize.height}
        onClick={handleStageClick}
        onTap={handleStageClick}
      >
        <Layer>
          {/* PDF 배경 */}
          {backgroundImage && (
            <KonvaImage
              image={backgroundImage}
              x={0}
              y={0}
              width={stageSize.width}
              height={stageSize.height}
              listening={false}
              ref={backgroundRef}
            />
          )}

          {/* 이미지 아이템 */}
          {imageItems.map((item) => (
            <CanvasImageItem
              key={item.id}
              image={item.image}
              x={item.x}
              y={item.y}
              width={item.width}
              height={item.height}
              rotation={item.rotation}
              onSelect={readOnly ? undefined : () => setSelectedId?.(item.id)}
              onTransform={(newProps) =>
                setImageItems((prev) =>
                  prev.map((i) => (i.id === item.id ? { ...i, ...newProps } : i))
                )
              }
              onEditStart={() => onRequestImageEdit(item)}
              ref={selectedId === item.id ? selectedImageRef : null}
            />
          ))}

          {/* 텍스트 아이템 (Group 래핑) */}
          {textItems.map((item) => (
            <CanvasTextItem
              key={item.id}
              text={item.text}
              x={item.x}
              y={item.y}
              fontSize={item.fontSize}
              fontFamily={item.fontFamily}
              color={item.color}
              align={item.align}
              width={item.width}
              scaleWithAnchor={true}     // 오른쪽 앵커로 전체 균등 확대
              autoFitWidth={true}        // 글리프 폭에 딱 맞게 (여백 제거)
              onSelect={readOnly ? undefined : () => setSelectedId(item.id)}
              onEditStart={
                readOnly
                  ? undefined
                  : () => {
                      setEditingId(item.id);
                      onRequestTextEdit(item);
                    }
              }
              onTransform={
                readOnly
                  ? undefined
                  : (p) =>
                      setTextItems((prev) =>
                        prev.map((t) =>
                          t.id === item.id
                            ? {
                                ...t,
                                x: p.x,
                                y: p.y,
                                width: p.width,
                                ...(p.fontSize !== undefined ? { fontSize: p.fontSize } : {})
                              }
                            : t
                        )
                      )
              }
              ref={selectedId === item.id ? selectedTextRef : null}
            />
          ))}

          {!readOnly && (
            <Transformer
              ref={transformerRef}
              enabledAnchors={['middle-right']} // 오른쪽만(왼쪽 기준 고정)
              borderStroke="#4A9EAF"
              borderDash={[6, 5]}
              anchorSize={10}
              anchorCornerRadius={10}
              rotateEnabled={false}
              padding={0}                // 여백처럼 보이는 UI 패딩 제거
              flipEnabled={false}
              boundBoxFunc={(oldBox, newBox) => {
                const minWidth = 30;
                if (newBox.width < minWidth || newBox.width <= 0) return oldBox;
                return newBox;
              }}
            />
          )}
        </Layer>
      </Stage>
    </div>
  );
};

export default CanvasStage;
