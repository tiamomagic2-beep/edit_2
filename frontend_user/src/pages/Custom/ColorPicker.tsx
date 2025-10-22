import React, { useState, useCallback, useEffect } from 'react';
import './ColorPicker.css';

interface CMYKValues {
  c: number;
  m: number;
  y: number;
  k: number;
}

interface RGBValues {
  r: number;
  g: number;
  b: number;
}

interface SliderProps {
  label: string;
  color: keyof CMYKValues;
  value: number;
  onChange: (color: keyof CMYKValues, value: number) => void;
}

interface ColorPickerProps {
  onColorSelect: (color: string) => void;
  onCancel: () => void;
  initialColor?: string;
}

const ColorPicker: React.FC<ColorPickerProps> = ({
  onColorSelect,
  onCancel,
  initialColor = '#ffffff'
}) => {
  const [cmyk, setCmyk] = useState<CMYKValues>({ c: 0, m: 0, y: 0, k: 0 });
  const [selectedColor, setSelectedColor] = useState<string>(initialColor);

  // CMYK to RGB conversion
  const cmykToRgb = useCallback((c: number, m: number, y: number, k: number): RGBValues => {
    const r = Math.round(255 * (1 - c / 100) * (1 - k / 100));
    const g = Math.round(255 * (1 - m / 100) * (1 - k / 100));
    const b = Math.round(255 * (1 - y / 100) * (1 - k / 100));
    return { r, g, b };
  }, []);

  // RGB to Hex conversion
  const rgbToHex = useCallback((r: number, g: number, b: number): string => {
    return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
  }, []);

  // Hex to RGB conversion
  const hexToRgb = useCallback((hex: string): RGBValues | null => {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result
      ? {
          r: parseInt(result[1], 16),
          g: parseInt(result[2], 16),
          b: parseInt(result[3], 16)
        }
      : null;
  }, []);

  // RGB to CMYK conversion
  const rgbToCmyk = useCallback((r: number, g: number, b: number): CMYKValues => {
    const rNorm = r / 255;
    const gNorm = g / 255;
    const bNorm = b / 255;

    const k = 1 - Math.max(rNorm, Math.max(gNorm, bNorm));
    const c = k === 1 ? 0 : (1 - rNorm - k) / (1 - k);
    const m = k === 1 ? 0 : (1 - gNorm - k) / (1 - k);
    const y = k === 1 ? 0 : (1 - bNorm - k) / (1 - k);

    return {
      c: Math.round(c * 100),
      m: Math.round(m * 100),
      y: Math.round(y * 100),
      k: Math.round(k * 100)
    };
  }, []);

  // Initialize CMYK values from initial color
  useEffect(() => {
    const rgb = hexToRgb(initialColor);
    if (rgb) {
      const cmykValues = rgbToCmyk(rgb.r, rgb.g, rgb.b);
      setCmyk(cmykValues);
    }
  }, [initialColor, hexToRgb, rgbToCmyk]);

  // Update color based on CMYK values
  const updateColorFromCmyk = useCallback((): void => {
    const rgb = cmykToRgb(cmyk.c, cmyk.m, cmyk.y, cmyk.k);
    const hex = rgbToHex(rgb.r, rgb.g, rgb.b);
    setSelectedColor(hex);
  }, [cmyk, cmykToRgb, rgbToHex]);

  useEffect(() => {
    updateColorFromCmyk();
  }, [updateColorFromCmyk]);

  const handleSliderChange = (color: keyof CMYKValues, value: number): void => {
    setCmyk((prev) => ({ ...prev, [color]: value }));
  };

  const handlePaletteColorSelect = (color: string): void => {
    setSelectedColor(color);
    const rgb = hexToRgb(color);
    if (rgb) {
      const cmykValues = rgbToCmyk(rgb.r, rgb.g, rgb.b);
      setCmyk(cmykValues);
    }
  };

  const handleColorConfirm = (): void => {
    onColorSelect(selectedColor);
  };

  // Predefined color palette - Modern colorful palette (24 colors in 6x4 grid)
  const colorPalette: string[] = [
    '#ffffff', // White
    '#ff0000', // Red
    '#ff00ff', // Magenta
    '#0000ff', // Blue
    '#00ffff', // Cyan
    '#00ff00', // Green
    '#ffff00', // Yellow
    '#000000', // Black
    '#f0f0f0', // Light gray
    '#800000', // Dark red
    '#800080', // Purple
    '#000080', // Navy
    '#008080', // Teal
    '#008000', // Dark green
    '#808000', // Olive
    '#404040', // Dark gray
    '#c0c0c0', // Silver
    '#ff6666', // Light red
    '#ff66ff', // Light magenta
    '#6666ff', // Light blue
    '#66ffff', // Light cyan
    '#66ff66', // Light green
    '#ffff66', // Light yellow
    '#808080'  // Gray
  ];

  const SliderComponent: React.FC<SliderProps> = ({ label, color, value, onChange }) => {
    const getSliderBackground = (): string => {
      switch (color) {
        case 'c':
          return 'linear-gradient(to right, #ffffff, #00ffff)';
        case 'm':
          return 'linear-gradient(to right, #ffffff, #ff00ff)';
        case 'y':
          return 'linear-gradient(to right, #ffffff, #ffff00)';
        case 'k':
          return 'linear-gradient(to right, #ffffff, #000000)';
        default:
          return '#e0e0e0';
      }
    };

    return (
      <div className="slider-container">
        <div className="slider-label">{label}</div>
        <div className="slider-track-container">
          <div className="slider-track" style={{ background: getSliderBackground() }}>
            <input
              type="range"
              min="0"
              max="100"
              value={value}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                onChange(color, parseInt(e.target.value))
              }
              className="slider-input"
            />
            <div className="slider-thumb" style={{ left: `${value}%` }} />
          </div>
        </div>
        <div className="slider-value">{value}%</div>
      </div>
    );
  };

  return (
    <div className="color-picker">
      {/* Header with Cancel/Confirm buttons */}
      <div className="color-picker-header">
        <button className="color-picker-button cancel" onClick={onCancel}>
          취소
        </button>
        <span className="color-picker-title">색상 채우기</span>
        <button className="color-picker-button confirm" onClick={handleColorConfirm}>
          확인
        </button>
      </div>

      {/* CMYK Dropdown */}
      <div className="cmyk-dropdown">
        <div className="cmyk-dropdown-content">
          <span className="cmyk-dropdown-label">CMYK 슬라이더</span>
          <div className="cmyk-dropdown-indicator">
            <div className="color-preview-small" style={{ backgroundColor: selectedColor }} />
            <svg className="dropdown-arrow" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M19 9l-7 7-7-7"
              />
            </svg>
          </div>
        </div>
      </div>

      {/* CMYK Sliders */}
      <div className="sliders-container">
        <SliderComponent label="시안색" color="c" value={cmyk.c} onChange={handleSliderChange} />
        <SliderComponent label="마젠타" color="m" value={cmyk.m} onChange={handleSliderChange} />
        <SliderComponent label="노란색" color="y" value={cmyk.y} onChange={handleSliderChange} />
        <SliderComponent label="검은색" color="k" value={cmyk.k} onChange={handleSliderChange} />
      </div>

      {/* Color Palette */}
      <div className="palette-container">
        <div className="palette-title">팔레트</div>
        <div className="palette-grid">
          {colorPalette.map((color: string, index: number) => (
            <button
              key={index}
              className={`palette-color ${selectedColor === color ? 'selected' : ''}`}
              style={{ backgroundColor: color }}
              onClick={() => handlePaletteColorSelect(color)}
              aria-label={`색상 ${color} 선택`}
            />
          ))}
        </div>
      </div>

    </div>
  );
};

export default ColorPicker;
