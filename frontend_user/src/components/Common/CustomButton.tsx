import React from 'react';
import './CustomButton.css';

interface CustomButtonProps {
  label: string;
  backgroundColor?: string;
  borderColor?: string;
  textColor?: string;
  onClick?: () => void;
}

const CustomButton: React.FC<CustomButtonProps> = ({
  label,
  backgroundColor = '#4A9EAF',
  borderColor = '#4A9EAF',
  textColor = '#FFFFFF',
  onClick
}) => {
  return (
    <button
      className="custom-button"
      style={{
        backgroundColor,
        borderColor,
        color: textColor
      }}
      onClick={onClick}
    >
      {label}
    </button>
  );
};

export default CustomButton;
