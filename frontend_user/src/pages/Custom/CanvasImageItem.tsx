import { forwardRef } from 'react';
import { Image as KonvaImage } from 'react-konva';
import type { KonvaEventObject } from 'konva/lib/Node';

type Props = {
  image: HTMLImageElement;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  onSelect?: () => void;
  onTransform: (newProps: {
    x: number;
    y: number;
    width: number;
    height: number;
    rotation: number;
  }) => void;
  onEditStart?: () => void;
};

const CanvasImageItem = forwardRef<any, Props>(
  ({ image, x, y, width, height, rotation, onSelect, onTransform, onEditStart }, ref) => {
    return (
      <KonvaImage
        image={image}
        x={x}
        y={y}
        width={width}
        height={height}
        rotation={rotation}
        draggable
        onClick={onSelect}
        onTap={onSelect}
        onDblClick={onEditStart}
        onDblTap={onEditStart}
        ref={ref}
        onDragEnd={(e: KonvaEventObject<DragEvent>) => {
          onTransform({
            x: e.target.x(),
            y: e.target.y(),
            width,
            height,
            rotation
          });
        }}
        onTransformEnd={(e) => {
          const node = e.target;
          const scaleX = node.scaleX();
          const scaleY = node.scaleY();

          onTransform({
            x: node.x(),
            y: node.y(),
            width: node.width() * scaleX,
            height: node.height() * scaleY,
            rotation: node.rotation()
          });

          node.scaleX(1);
          node.scaleY(1);
        }}
      />
    );
  }
);

export default CanvasImageItem;
