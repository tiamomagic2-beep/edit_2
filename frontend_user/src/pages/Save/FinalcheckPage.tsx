import { useNavigate } from 'react-router-dom';
import './FinalcheckPage.css';

export default function Finalcheck() {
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
          굿즈로 나오기 전,
          <br />
          마지막 점검을 해볼까요?
        </p>
        <p className="content-container">
          실제 인쇄 크기로 보여지는 미리보기예요.
          <br />
          전체 디자인을 꼼꼼히 확인하신 후, 수정은 마지막에 한 번에 진행해 주세요 :)
        </p>
        <img src="/assets/save-data.png" className="save-img" />
      </div>
      <div className="button">
        <button className="onboarding-button">시작하기</button>
      </div>
    </div>
  );
}
