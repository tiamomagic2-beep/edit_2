import { Group, Text, Rect } from 'react-konva';
import type Konva from 'konva';
import { forwardRef, useLayoutEffect, useMemo, useRef, useState } from 'react';

type Props = {
  text: string;
  x: number;
  y: number;
  fontSize: number;
  fontFamily: string;
  color: string;
  align: 'left' | 'center' | 'right';
  width: number; // 초기값(줄바꿈 모드일 때 사용). autoFitWidth=true면 무시
  onSelect?: () => void;
  onEditStart?: () => void;
  onTransform?: (p: { x: number; y: number; width: number; fontSize?: number }) => void;
  scaleWithAnchor?: boolean;   // 오른쪽 앵커 드래그 시 전체 균등확대
  autoFitWidth?: boolean;      // 글리프 폭에 딱 맞춤 (여백 0)
  debug?: boolean;
};

// 재사용 오프스크린 캔버스
const measureCanvas = document.createElement('canvas');
const measureCtx = measureCanvas.getContext('2d')!;

// 글리프 "진짜 폭" 측정 (멀티라인: 가장 긴 줄 기준)
function measureGlyphWidthByCanvas(
  text: string,
  fontSize: number,
  fontFamily: string,
  fontWeight = 'normal',
  fontStyle = 'normal',
  letterSpacing = 0
) {
  // Konva는 letterSpacing 지원하지만 canvas 2D는 직접 보정 필요
  // 간단히: (문자수-줄 수) * letterSpacing 더해준다
  // (너가 letterSpacing쓰지 않으면 0)
  measureCtx.font = `${fontStyle} ${fontWeight} ${fontSize}px ${fontFamily}`;
  const lines = text.split('\n');
  let max = 1;
  for (const line of lines) {
    const m = measureCtx.measureText(line);
    const base = m.width;
    const ls = letterSpacing ? (Math.max(line.length - 1, 0) * letterSpacing) : 0;
    max = Math.max(max, base + ls);
  }
  return max;
}

const CanvasTextItem = forwardRef<Konva.Group, Props>(
  (
    {
      text,
      x,
      y,
      fontSize,
      fontFamily,
      color,
      align,
      width,
      onSelect,
      onEditStart,
      onTransform,
      scaleWithAnchor = true,
      autoFitWidth = true,
      debug = false
    },
    ref
  ) => {
    const textRef = useRef<Konva.Text>(null);

    // 1) 글리프 "진짜 폭"을 canvas.measureText로 계산 (여백 0)
    const fittedWidth = useMemo(
      () =>
        autoFitWidth
          ? Math.max(
              1,
              measureGlyphWidthByCanvas(text, fontSize, fontFamily /* weight/style/spacing 필요시 추가 */)
            )
          : width,
      [text, fontSize, fontFamily, autoFitWidth, width]
    );

    // 2) 수직 방향(상/하) 버퍼는 Konva 내부 메트릭 영향이 조금 남음 → 시야 확인용 디버그 박스
    const [bbox, setBbox] = useState({ w: fittedWidth, h: fontSize, dx: 0, dy: 0 });
    useLayoutEffect(() => {
      const node = textRef.current;
      if (!node) return;
      // 수직 보정은 Konva가 계산한 bounding을 참고(수평폭은 우리가 fittedWidth로 확정)
      const r = (node as any).getClientRect({ skipShadow: true, skipStroke: true });
      setBbox({
        w: fittedWidth,
        h: Math.max(1, r.height || fontSize),
        dx: 0,
        dy: 0
      });
    }, [text, fontSize, fontFamily, fittedWidth]);

    // 3) 드래그 중 균등 스케일
    const handleTransform = (e: Konva.KonvaEventObject<Event>) => {
      if (!scaleWithAnchor) return;
      const g = e.target as Konva.Group;
      const sx = g.scaleX();
      g.scaleY(sx);
      g.getLayer()?.batchDraw();
    };

    // 4) 드래그 끝: scale을 fontSize/width에 굽고, scale은 1로 리셋
    const handleTransformEnd = (e: Konva.KonvaEventObject<Event>) => {
      if (!onTransform) return;
      const g = e.target as Konva.Group;
      const sx = g.scaleX() || 1;
      const sy = g.scaleY() || 1;
      const uni = scaleWithAnchor ? Math.max(sx, sy) : sx;

      let nextFontSize = fontSize;
      let nextWidth = width;

      if (scaleWithAnchor) {
        nextFontSize = Math.max(1, fontSize * uni);
        // 새 폰트로 다시 "진짜 폭" 측정(완전 타이트)
        nextWidth = autoFitWidth
          ? Math.max(1, measureGlyphWidthByCanvas(text, nextFontSize, fontFamily))
          : Math.max(1, fittedWidth * uni);
      } else if (autoFitWidth) {
        nextWidth = fittedWidth; // 이미 타이트
      } else {
        nextWidth = Math.max(1, width * sx);
      }

      onTransform({
        x: g.x(),
        y: g.y(),
        width: nextWidth,
        ...(scaleWithAnchor ? { fontSize: nextFontSize } : {})
      });

      g.scaleX(1);
      g.scaleY(1);
    };

    return (
      <Group
        ref={ref}
        x={x}
        y={y}
        draggable={!!onTransform}
        onClick={onSelect}
        onTap={onSelect}
        onDblClick={onEditStart}
        onDblTap={onEditStart}
        onTransform={handleTransform}
        onTransformEnd={handleTransformEnd}
        onDragEnd={(e) =>
          onTransform?.({ x: e.target.x(), y: e.target.y(), width: fittedWidth })
        }
      >
        {debug && (
          <Rect
            x={0}
            y={0}
            width={bbox.w}
            height={bbox.h}
            stroke="#4A9EAF"
            dash={[6, 5]}
            listening={false}
          />
        )}
        <Text
          ref={textRef}
          x={0}                 // 수평 여백 0이므로 오프셋 불필요
          y={0}
          text={text}
          fontSize={fontSize}
          fontFamily={fontFamily}
          fill={color}
          align={align}
          width={fittedWidth}   // ← ✨ measureText로 얻은 "진짜 폭" (좌우 여백 0)
          wrap={'none'}         // 자동 줄바꿈 끄고, \n 만 줄바꿈 (가장 긴 줄 기준 폭)
          lineHeight={1}
          padding={0}
          draggable={false}
          perfectDrawEnabled={false}
        />
      </Group>
    );
  }
);

export default CanvasTextItem;
