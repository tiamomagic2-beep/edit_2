type StepPanelProps = {
  title: string;
  description: string;
  image: string;
  current: number;
  total: number;
};

export default function StepPanel({ title, description, image, current, total }: StepPanelProps) {
  return (
    <>
      <h2 className="onboarding-title">{title}</h2>
      <img src={image} alt={title} className="onboarding-image" />
      <p className="onboarding-description">{description}</p>

      <div className="onboarding-indicator">
        {Array.from({ length: total }).map((_, i) => (
          <span key={i} className={`dot ${i === current ? 'active' : ''}`} />
        ))}
      </div>
    </>
  );
}
