import { useState } from 'react';
import StepPanel from './StepPanel';
import './OnboardingPage.css';

const stepData = [
  {
    title: 'STEP 1',
    description: '넣고 싶은 사진이나 텍스트를\n자유롭게 선택해보세요!',
    image: '/assets/onboarding1.png'
  },
  {
    title: 'STEP 2',
    description: '저장 버튼을 누르시면\n모든 과정이 끝나요!',
    image: '/assets/onboarding2.png'
  },
  {
    title: 'STEP 3',
    description: '제작&배송 정보는\n블립 앱에서 확인할 수 있어요!',
    image: '/assets/onboarding3.png'
  }
];

export default function Onboarding() {
  const [step, setStep] = useState(0);

  const handleNext = () => {
    if (step < stepData.length - 1) {
      setStep(step + 1);
    } else {
      alert('온보딩 완료!');
    }
  };

  return (
    <div className="onboarding-container">
      <StepPanel
        title={stepData[step].title}
        description={stepData[step].description}
        image={stepData[step].image}
        current={step}
        total={stepData.length}
      />
      <button className="onboarding-button" onClick={handleNext}>
        계속하기
      </button>
    </div>
  );
}
