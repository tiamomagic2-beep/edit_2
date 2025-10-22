import { useNavigate } from 'react-router-dom';
import '../../styles/Save/FinalcheckPage.css';
import CustomButton from '../../components/Common/CustomButton';

export default function Finalcheck() {
  const navigate = useNavigate();

  const next = () => {
    navigate('/onboarding');
  };
  return (
    <div className="save-container">
        <div className='container'>
        <p className="title-container">
            확인 완료!<br />
            저장하시면 나만의<br />
            굿즈가 제작돼요!
        </p>
        <p className='content-container'>자세한 내용은 블립 앱 구매 내역을 확인해보세요!</p>
        <img src="/assets/save-data.png" className='save-img' />
        </div>
        <div className='button'>
        <CustomButton
            label="수정하기"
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
