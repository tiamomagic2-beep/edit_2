import './SaveloadingPage.css';

export default function Saveloading() {
  return (
    <div className="saveloading-container">
      <img src="/assets/save-data2.png" className="saving-img" />
      <div className="progress">
        <p className="number">80</p>
        <p className="percent">%</p>
      </div>
      <div className="notice-container">
        <p className="text1">데이터를 변환하는 중이에요!</p>
        <div className="line" />
        <p className="text2">완료 후 자동으로 페이지가 전환됩니다.</p>
      </div>
    </div>
  );
}
