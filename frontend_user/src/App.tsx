import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Login from './pages/Intro/LoginPage';
import Onboarding from './pages/Intro/OnboardingPage';
import Savedata from './pages/Save/SavedataPage';
import Saveloading from './pages/Save/SaveLoadingPage';
import CustomHome from './pages/Custom/CustomPage';
import Finalcheck from './pages/Save/FinalcheckPage';
import Preview from './pages/Save/PreviewPage';


const App: React.FC = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/onboarding" element={<Onboarding />} />
        <Route path="/save" element={<Savedata />} />
        <Route path="/finalcheck" element={<Finalcheck />} />
        <Route path="/saveloading" element={<Saveloading />} />
        <Route path="/customHome" element={<CustomHome />} />
        <Route path="/preview" element={<Preview />} />
      </Routes>
    </BrowserRouter>
  );
};

export default App;
