import JoinMotif from "./JoinMotif";

export default function FeatureCard({ title, motif }) {
  return (
    <article className="join-point">
      <span className="join-point__mark" aria-hidden="true"><JoinMotif name={motif} /></span>
      <div className="join-point__body">
        <h3 className="join-point__title">{title}</h3>
      </div>
    </article>
  );
}
