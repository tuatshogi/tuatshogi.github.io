export default function FeatureCard({ title, numeral }) {
  return (
    <article className="join-point">
      <span className="join-point__mark" aria-hidden="true">{numeral}</span>
      <div className="join-point__body">
        <h3 className="join-point__title">{title}</h3>
      </div>
    </article>
  );
}
