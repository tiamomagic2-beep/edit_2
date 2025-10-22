import React, { useState, useRef, useEffect } from 'react';
import './TextEditorOverlay.css';
import { ReactComponent as FontIcon } from '../../assets/overlay-text.svg';
import { ReactComponent as ColorIcon } from '../../assets/overlay-color.svg';
import { ReactComponent as AlignIcon } from '../../assets/overlay-align.svg';
import { ReactComponent as DeleteIcon } from '../../assets/overlay-delete.svg';
import ColorPicker from './ColorPicker';

type Props = {
  initialText?: string;
  initialFontSize?: number;
  initialFontFamily?: string;
  initialColor?: string;
  initialAlign?: 'left' | 'center' | 'right';
  initialWidth?: number;
  onCancel: () => void;
  onSave: (
    text: string,
    fontSize: number,
    fontFamily: string,
    color: string,
    textAlign: 'left' | 'center' | 'right',
    width: number
  ) => void;
  onDelete?: () => void;
};

const ICONS = {
  font: FontIcon,
  color: ColorIcon,
  align: AlignIcon,
  delete: DeleteIcon
} as const;

const FONT_LIST = ['Arial', 'Georgia', 'Comic Sans MS', 'Courier New'];
const COLOR_LIST = [
  '#000000',
  '#FF0000',
  '#00FF00',
  '#0000FF',
  '#FFFF00',
  '#FF00FF',
  '#00FFFF',
  '#FFA500'
];

// 컬러 피커 트리거용 특별한 색상 (팔레트 아이콘 역할)
const COLOR_PICKER_TRIGGER = 'picker';

const TextEditorOverlay: React.FC<Props> = ({
  initialText = '',
  initialFontSize = 20,
  initialFontFamily = 'Arial',
  initialColor = '#000000',
  initialAlign = 'center',
  initialWidth = 300,
  onCancel,
  onSave,
  onDelete
}) => {
  const [text, setText] = useState(initialText);
  const [fontSize, setFontSize] = useState(initialFontSize);
  const [width, setWidth] = useState(initialWidth);
  const [fontFamily, setFontFamily] = useState(initialFontFamily);
  const [color, setColor] = useState(initialColor);
  const [textAlign, setTextAlign] = useState(initialAlign);
  const [activeOption, setActiveOption] = useState<'font' | 'color' | 'align' | 'delete'>('font');
  const [bottomOffset, setBottomOffset] = useState(20);
  const [topOffset, setTopOffset] = useState(16);
  const [showColorPicker, setShowColorPicker] = useState(false);
  const [isClosing, setIsClosing] = useState(false);

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const sliderRef = useRef<HTMLInputElement>(null);

  // textarea 자동 높이
  useEffect(() => {
    const ta = textareaRef.current;
    if (ta) {
      ta.style.height = 'auto';
      ta.style.height = `${ta.scrollHeight}px`;
    }
  }, [text, fontSize, fontFamily, textAlign]);

  // autofocus
  useEffect(() => {
    textareaRef.current?.focus();
    const id = setTimeout(() => {
      textareaRef.current?.focus();
      // 커서를 텍스트 끝으로 이동
      if (textareaRef.current) {
        const textLength = textareaRef.current.value.length;
        textareaRef.current.setSelectionRange(textLength, textLength);
      }
    }, 100);
    return () => clearTimeout(id);
  }, []);

  // 모바일 키보드 높이 감지
  useEffect(() => {
    const vv = window.visualViewport;
    if (!vv) return;

    // 1) 스크롤/터치 무효화 함수 (textarea width 크기 슬라이더는 제외)
    const preventScroll = (e: Event) => {
      if (sliderRef.current?.contains(e.target as Node)) {
        return;
      }
      e.preventDefault();
      e.stopPropagation();
    };

    // 2) 리사이즈 콜백: 키보드 Up/Down 감지
    const onResize = () => {
      const keyboardH = window.innerHeight - vv.height;
      setBottomOffset(keyboardH + 20);
      setTopOffset(vv.offsetTop + 16);

      if (keyboardH > 0) {
        // 키보드 올라왔을 때—스크롤/터치 차단
        document.addEventListener('touchmove', preventScroll, { passive: false });
        document.addEventListener('wheel', preventScroll, { passive: false });
      } else {
        // 키보드 내려갔을 때—리스너 해제
        document.removeEventListener('touchmove', preventScroll);
        document.removeEventListener('wheel', preventScroll);
      }
    };

    // 3) 리스너 등록 & 초기 호출
    vv.addEventListener('resize', onResize);
    onResize();

    // 4) cleanup: 뒷정리
    return () => {
      vv.removeEventListener('resize', onResize);
      document.removeEventListener('touchmove', preventScroll);
      document.removeEventListener('wheel', preventScroll);
    };
  }, []);

  useEffect(() => {
    const scale = width / initialWidth; // 변화 비율
    setFontSize(initialFontSize * scale); // 비례 적용
  }, [width]);

  const handleClose = (callback: () => void) => {
    setIsClosing(true);
    setTimeout(() => {
      callback();
    }, 300); // CSS 애니메이션 시간과 동일
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      handleClose(onCancel);
    } else if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleClose(() => onSave(text.trim(), fontSize, fontFamily, color, textAlign, width));
    }
  };

  const handleColorSelect = (selectedColor: string) => {
    if (selectedColor === COLOR_PICKER_TRIGGER) {
      setShowColorPicker(true);
    } else {
      setColor(selectedColor);
      setShowColorPicker(false);
    }
  };

  const handleColorPickerSelect = (pickedColor: string) => {
    setColor(pickedColor);
    setShowColorPicker(false);
  };

  const handleColorPickerCancel = () => {
    setShowColorPicker(false);
  };

  return (
    <div className={`editor-overlay ${isClosing ? 'closing' : ''}`}>
      {/* 컬러 피커 모달 */}
      {showColorPicker && (
        <div className="color-picker-modal">
          <div className="color-picker-backdrop" onClick={handleColorPickerCancel} />
          <div className="color-picker-container">
            <ColorPicker
              onColorSelect={handleColorPickerSelect}
              onCancel={handleColorPickerCancel}
              initialColor={color}
            />
          </div>
        </div>
      )}

      {/* 취소/완료 */}
      <div className="editor-button-fixed" style={{ top: `${topOffset}px` }}>
        <button onClick={() => handleClose(onCancel)}>취소</button>
        <button onClick={() => handleClose(() => onSave(text.trim(), fontSize, fontFamily, color, textAlign, width))}>
          완료
        </button>
      </div>

      {/* 텍스트 입력 */}
      <div className={`editor-textarea-container ${isClosing ? 'closing' : ''}`}>
        <textarea
          ref={textareaRef}
          className="editor-textarea-floating"
          value={text}
          onChange={(e) => setText(e.target.value)}
          onBlur={() => {
            setBottomOffset(20);
            setTopOffset(16);
          }}
          onKeyDown={handleKeyDown}
          style={{
            fontFamily,
            color,
            textAlign,
            width: `${width}px`,
            fontSize: `${fontSize}px`
          }}
        />
      </div>

      {/* textarea width 크기 슬라이더 */}
      <input
        ref={sliderRef}
        type="range"
        min={100}
        max={600}
        value={width}
        onChange={(e) => setWidth(+e.target.value)}
        className="editor-fontsize-slider"
      />

      {/* 옵션 버튼 그룹 */}
      <div className="option-button-group" style={{ bottom: `${bottomOffset}px` }}>
        {(['font', 'color', 'align', 'delete'] as const).map((key) => {
          const Icon = ICONS[key];
          return (
            <div
              key={key}
              className={`option-button ${activeOption === key ? 'active' : ''}`}
              onClick={key === 'delete' ? () => handleClose(onDelete || (() => {})) : () => setActiveOption(key)}
            >
              <Icon className="this-icon" />
            </div>
          );
        })}
      </div>

      {/* 옵션 캐러셀 */}
      {activeOption === 'font' && (
        <div className="option-carousel" style={{ bottom: `${bottomOffset + 50}px` }}>
          {FONT_LIST.map((f) => (
            <button
              key={f}
              onClick={() => setFontFamily(f)}
              className={f === fontFamily ? 'active' : ''}
              style={{ fontFamily: f }}
            >
              {f}
            </button>
          ))}
        </div>
      )}

      {activeOption === 'color' && (
        <div className="option-carousel" style={{ bottom: `${bottomOffset + 50}px` }}>
          {COLOR_LIST.map((c) => (
            <div
              key={c}
              className="color-dot"
              style={{ backgroundColor: c, borderColor: c === color ? '#4a9eaf' : '#eee' }}
              onClick={() => handleColorSelect(c)}
            />
          ))}
          {/* 컬러 피커 트리거 버튼 */}
          <div
            className="color-dot color-picker-trigger"
            onClick={() => handleColorSelect(COLOR_PICKER_TRIGGER)}
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <circle cx="12" cy="12" r="3" />
              <path d="M12 1v6m0 6v6" />
              <path d="m19.07 4.93-4.24 4.24m-5.66 5.66L4.93 19.07" />
              <path d="m1 12 6 0m6 0 6 0" />
              <path d="m4.93 4.93 4.24 4.24m5.66 5.66 4.24 4.24" />
            </svg>
          </div>
        </div>
      )}

      {activeOption === 'align' && (
        <div className="option-carousel" style={{ bottom: `${bottomOffset + 50}px` }}>
          {(['left', 'center', 'right'] as const).map((a) => (
            <button
              key={a}
              onClick={() => setTextAlign(a)}
              className={a === textAlign ? 'active' : ''}
            >
              {a}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default TextEditorOverlay;
