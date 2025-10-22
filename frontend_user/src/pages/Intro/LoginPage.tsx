import { useNavigate } from 'react-router-dom';
import './LoginPage.css';

export default function Login() {
  const navigate = useNavigate();

  const next = () => {
    navigate('/onboarding');
  };
  return (
    <div className="login-container">
      <p className="title-container">
        반가워요! 지금부터
        <br />
        &#123;2025 ITZY 이어북&#125;
        <br />
        디자인을 시작해볼까요?
      </p>
      <p className="content-container">CASK를 통해 나만의 굿즈를 만들어보세요!</p>
      <img src="/assets/login.png" className="login-img" />
      <button className="login-button" onClick={next}>
        blip으로 시작하기
      </button>
    </div>
  );
}
