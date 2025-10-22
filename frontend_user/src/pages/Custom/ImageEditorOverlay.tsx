import React, { useEffect, useRef, useState } from 'react';
import { Stage, Layer, Image as KonvaImage, Transformer } from 'react-konva';
import type { KonvaEventObject } from 'konva/lib/Node';
import type Konva from 'konva';

type Props = {
  imageURL: string;
  onSave: (imageItem: {
    id: string;
    image: HTMLImageElement;
    x: number;   // ★ CanvasStage 좌표로 변환된 값
    y: number;   // ★ CanvasStage 좌표로 변환된 값
    width: number;
    height: number;
    rotation: number;
  }) => void;
  onCancel: () => void;
  onDelete?: () => void;
};

const CANVAS_WRAPPER_SELECTOR = '.canvas-stage-wrapper'; // CanvasStage의 div

const ImageEditorOverlay: React.FC<Props> = ({ imageURL, onSave, onCancel, onDelete }) => {
  const [img, setImg] = useState<HTMLImageElement | null>(null);

  // 오버레이 Stage는 화면 전체(뷰포트) 기준
  const [stageSize, setStageSize] = useState<{ width: number; height: number }>({
    width: window.innerWidth,
    height: window.innerHeight,
  });

  // 위치/크기/회전은 "뷰포트 기준"으로 들고 있다가 저장 시 변환
  const [x, setX] = useState(50);
  const [y, setY] = useState(50);
  const [width, setWidth] = useState(200);
  const [height, setHeight] = useState(200);
  const [rotation, setRotation] = useState(0);

  const imageRef = useRef<Konva.Image>(null);
  const transformerRef = useRef<Konva.Transformer>(null);

  const getCanvasRect = () =>
    document.querySelector(CANVAS_WRAPPER_SELECTOR)?.getBoundingClientRect() || null;

  // 윈도우 리사이즈 반영
  useEffect(() => {
    const onResize = () => {
      setStageSize({ width: window.innerWidth, height: window.innerHeight });
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // 이미지 로드 → 초기 크기 계산 → "캔버스 중심"에 배치 (뷰포트 좌표로)
  useEffect(() => {
    const image = new window.Image();
    image.src = imageURL;
    image.onload = () => {
      setImg(image);
      const aspect = image.width / image.height;
      const initWidth = 200;
      const initHeight = initWidth / aspect;
      setWidth(initWidth);
      setHeight(initHeight);

      const r = getCanvasRect();
      if (r) {
        // 캔버스 중심(뷰포트 좌표) - 이미지 절반
        const centerX = r.left + r.width / 2 - initWidth / 2;
        const centerY = r.top + r.height / 2 - initHeight / 2;
        setX(centerX);
        setY(centerY);
      } else {
        // fallback: 화면 중심
        setX((stageSize.width - initWidth) / 2);
        setY((stageSize.height - initHeight) / 2);
      }
    };
  }, [imageURL, stageSize.width, stageSize.height]);

  useEffect(() => {
    if (transformerRef.current && imageRef.current) {
      transformerRef.current.nodes([imageRef.current]);
      transformerRef.current.getLayer()?.batchDraw();
    }
  }, [img]);

  const handleDragEnd = (e: KonvaEventObject<DragEvent>) => {
    setX(e.target.x());
    setY(e.target.y());
  };

  const handleTransformEnd = () => {
    const node = imageRef.current;
    if (node) {
      const scaleX = node.scaleX();
      const scaleY = node.scaleY();

      setWidth(node.width() * scaleX);
      setHeight(node.height() * scaleY);
      setRotation(node.rotation());

      node.scaleX(1);
      node.scaleY(1);
    }
  };

  // 저장 시: 뷰포트 좌표(x,y) → CanvasStage 좌표로 변환
  const convertToStageCoordsAndSave = () => {
    if (!img) return;
    const r = getCanvasRect();
    const stageX = r ? x - r.left : x; // 캔버스 좌상단 기준으로 보정
    const stageY = r ? y - r.top : y;

    onSave({
      id: `${Date.now()}`,
      image: img,
      x: stageX,
      y: stageY,
      width,
      height,
      rotation,
    });
  };

  return (
    <div className="editor-overlay">
      <Stage width={stageSize.width} height={stageSize.height}>
        <Layer>
          {img && (
            <>
              <KonvaImage
                image={img}
                x={x}
                y={y}
                width={width}
                height={height}
                rotation={rotation}
                draggable
                onDragEnd={handleDragEnd}
                onTransformEnd={handleTransformEnd}
                ref={imageRef}
              />
              <Transformer
                ref={transformerRef}
                rotateEnabled
                enabledAnchors={['top-left', 'top-right', 'bottom-left', 'bottom-right']}
              />
            </>
          )}
        </Layer>
      </Stage>

      <div className="editor-button-fixed">
        <button onClick={onCancel}>취소</button>
        <button onClick={convertToStageCoordsAndSave}>완료</button>
      </div>

      {onDelete && (
        <div className="delete-button-wrapper">
          <button onClick={onDelete} className="delete-button">
            <img src="/assets/overlay-delete.svg" alt="삭제" />
          </button>
        </div>
      )}
    </div>
  );
};

export default ImageEditorOverlay;
