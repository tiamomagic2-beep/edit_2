import { useState, useEffect, useRef } from 'react';
import { TransformWrapper, TransformComponent } from 'react-zoom-pan-pinch';
import type { ReactZoomPanPinchRef } from 'react-zoom-pan-pinch';import './PreivewPage.css';
import CustomButton from '../../components/Common/CustomButton';
import type { TextItem, ImageItem, StorageData, SerializableImageItem } from '../../types';

export default function Preview() {
  const [loadedTextItems, setLoadedTextItems] = useState<TextItem[]>([]);
  const [loadedImageItems, setLoadedImageItems] = useState<ImageItem[]>([]);
  const [scaleRatio, setScaleRatio] = useState<number>(1);
  const [backgroundImage, setBackgroundImage] = useState<HTMLImageElement | null>(null);
  const [bgSize, setBgSize] = useState<{ width: number; height: number }>({ width: 0, height: 0 });

  // 뷰포트 & API refs
  const viewportRef = useRef<HTMLDivElement>(null);
  const apiRef = useRef<ReactZoomPanPinchRef | null>(null);

  // 1) 저장 데이터 로드
  useEffect(() => {
    const loadPreviewData = async () => {
      const raw = localStorage.getItem('canvas-project');
      if (!raw) return;
      const allData: { [page: number]: StorageData } = JSON.parse(raw);
      const pageData = allData[1];
      if (!pageData) return;

      const ratio = pageData.scaleRatio ?? 1;
      setScaleRatio(ratio);

      setBgSize({
        width: pageData.pdfWidth ?? 400,
        height: pageData.pdfHeight ?? 500
      });

      if (pageData.backgroundImageSrc) {
        const img = new window.Image();
        img.src = pageData.backgroundImageSrc;
        img.onload = () => setBackgroundImage(img);
      } else {
        setBackgroundImage(null);
      }

      const imageItems: ImageItem[] = await Promise.all(
        pageData.imageItems.map(async (item: SerializableImageItem) => {
          const img = new Image();
          img.src = item.imageSrc;
          await new Promise((resolve) => (img.onload = resolve));
          return {
            id: item.id,
            image: img,
            x: item.x * ratio,
            y: item.y * ratio,
            width: item.width * ratio,
            height: item.height * ratio,
            rotation: item.rotation
          };
        })
      );

      const textItems: TextItem[] = pageData.textItems.map((t) => ({
        ...t,
        x: t.x * ratio,
        y: t.y * ratio,
        fontSize: t.fontSize * ratio,
        width: t.width * ratio
      }));

      setLoadedTextItems(textItems);
      setLoadedImageItems(imageItems);
    };

    loadPreviewData();
  }, []);

  // 2) 초기 Fit & Center (bgSize가 정해지고 나서 실행)
  useEffect(() => {
    const api = apiRef.current;
    const viewport = viewportRef.current;
    if (!api || !viewport || !bgSize.width || !bgSize.height) return;

    const vw = viewport.clientWidth;
    const vh = viewport.clientHeight;
    const { width: w, height: h } = bgSize;

    const fitScale = Math.min(vw / w, vh / h);      // 화면에 맞추는 배율
    const initialScale = Math.max(0.5, fitScale);   // 너무 작아지지 않게 하한선
    const contentW = w * initialScale;
    const contentH = h * initialScale;
    const x = (vw - contentW) / 2;
    const y = (vh - contentH) / 2;

    api.setTransform(x, y, initialScale, 200, 'easeOut');
  }, [bgSize]);

  return (
    <div className="preview-wrapper">
      {/* 지도 같은 뷰포트 */}
      <div
        ref={viewportRef}
        className="preview-viewport"
      >
        <TransformWrapper
          ref={apiRef as any}
          minScale={0.7}
          maxScale={6}
          centerOnInit={false}
          limitToBounds={true}         // 빈 배경이 덜 보이도록. 필요 시 false로
          wheel={{ disabled: false, step: 0.15 }} // PC 휠줌; 원치 않으면 disabled: true
          pinch={{ disabled: false }}  // 모바일 핀치
          panning={{
            disabled: false,
            velocityDisabled: false,   // 관성
          }}
          doubleClick={{ disabled: false, mode: 'zoomIn' }}
          zoomAnimation={{ animationTime: 200, animationType: 'easeOut' }}
        >
          <TransformComponent
            wrapperStyle={{ width: '100%', height: '100%' }}
            contentStyle={{ display: 'inline-block', userSelect: 'none', pointerEvents: 'auto' }}
          >
            {/* === 여기부터가 "확대/축소/이동"의 대상 === */}
            <div
              className="canvas-wrapper"
              style={{
                width: bgSize.width,
                height: bgSize.height,
                position: 'relative'
              }}
            >
              {/* 배경 이미지 */}
              {backgroundImage && (
                <img
                  src={backgroundImage.src}
                  className="preview-img"
                  alt="preview"
                  draggable={false}
                  style={{
                    width: bgSize.width,
                    height: bgSize.height,
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    zIndex: 0,
                    display: 'block',
                    maxWidth: 'none'
                  }}
                />
              )}

              {/* 오버레이 (텍스트/이미지) */}
              <div
                className="preview-layer"
                style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  width: bgSize.width,
                  height: bgSize.height
                }}
              >
                {loadedTextItems.map((item) => (
                  <div
                    key={item.id}
                    className="preview-text"
                    style={{
                      position: 'absolute',
                      top: `${item.y}px`,
                      left: `${item.x}px`,
                      fontSize: `${item.fontSize}px`,
                      color: item.color,
                      fontFamily: item.fontFamily,
                      width: `${item.width}px`,
                      whiteSpace: 'pre-wrap',
                      zIndex: 1,
                      pointerEvents: 'none',
                    }}
                  >
                    {item.text}
                  </div>
                ))}
                {loadedImageItems.map((item) => (
                  <img
                    key={item.id}
                    src={item.image.src}
                    alt="custom"
                    draggable={false}
                    style={{
                      position: 'absolute',
                      top: `${item.y}px`,
                      left: `${item.x}px`,
                      width: `${item.width}px`,
                      height: `${item.height}px`,
                      transform: `rotate(${item.rotation ?? 0}deg)`,
                      zIndex: 1,
                      display: 'block',
                      maxWidth: 'none',
                      pointerEvents: 'none',
                    }}
                  />
                ))}
              </div>
            </div>
            {/* === 여기까지가 확대/이동 대상 === */}
          </TransformComponent>
        </TransformWrapper>
      </div>

      {/* 하단 버튼 영역은 고정 UI */}
      <div className="preview-buttons">
        <CustomButton
          label="수정하기"
          backgroundColor="#FFFFFF"
          borderColor="#4A9EAF"
          textColor="#4A9EAF"
          onClick={() => console.log('수정 클릭')}
        />
        <CustomButton
          label="저장하기"
          backgroundColor="#4A9EAF"
          borderColor="#4A9EAF"
          textColor="#FFFFFF"
          onClick={() => console.log('저장 클릭')}
        />
      </div>
    </div>
  );
}
