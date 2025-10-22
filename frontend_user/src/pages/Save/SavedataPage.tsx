import { useNavigate } from 'react-router-dom';
import './SavedataPage.css';
import CustomButton from '../../components/Common/CustomButton';

export default function Savedata() {
  const navigate = useNavigate();

  const next = () => {
    navigate('/onboarding');
  };
  return (
    <div className="save-container">
      <div className="container">
        <p className="title-container">
          디자인 완료!
          <br />
          저장하시면 나만의
          <br />
          굿즈가 배송돼요!
        </p>
        <p className="content-container">[솔루션]을 통해 나만의 이어북을 만들어보세요!</p>
        <img src="/assets/save-data.png" className="save-img" />
      </div>
      <div className="button">
        <CustomButton
          label="이전"
          backgroundColor="#FFFFFF"
          borderColor="#4A9EAF"
          textColor="#4A9EAF"
          onClick={() => console.log('버튼 클릭')}
        />
        <CustomButton
          label="저장하기"
          backgroundColor="#4A9EAF"
          borderColor="#4A9EAF"
          textColor="#FFFFFF"
          onClick={() => console.log('버튼 클릭')}
        />
      </div>
    </div>
  );
}
