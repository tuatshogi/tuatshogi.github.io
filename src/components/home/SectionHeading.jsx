export default function SectionHeading({ id, children, aside, className = "" }) {
  return (
    <header className={`home-section-heading ${className}`} data-stagger-item>
      <div>
        <h2 id={id}>{children}</h2>
      </div>
      {aside && <div className="home-section-heading__aside">{aside}</div>}
    </header>
  );
}
