// Line icons for the JOIN US points. Drawn on a 48px grid in currentColor so they follow
// .join-point__mark's colour and font-size.
const icons = {
  // A shogi piece with a sprout growing inside it: starting out.
  sprout: (
    <>
      <path d="M24 4 36 9l5 35H7l5-35Z" />
      <path d="M24 38V25" />
      <path d="M24 29c0-6-4.5-9-10-8.5.2 6 4.5 9 10 8.5Z" fill="currentColor" fillOpacity=".18" />
      <path d="M24 25.5c0-6.5 4.5-10.5 11-10 .2 6.8-4.5 10.5-11 10Z" fill="currentColor" fillOpacity=".18" />
    </>
  ),
  // A two-faced game clock: playing on your own schedule.
  clock: (
    <>
      <path d="M10 13.5h10M29 16h9" />
      <path d="M12 13.5V17M36 16v1" />
      <rect x="4" y="17" width="40" height="25" rx="3" />
      <circle cx="15" cy="29.5" r="7" />
      <circle cx="33" cy="29.5" r="7" />
      <path d="M15 29.5V25M15 29.5l3 2M33 29.5v-4.5M33 29.5h-3.5" />
    </>
  ),
  // A board with a piece on it: a place to play and study.
  board: (
    <>
      <rect x="5" y="5" width="38" height="38" rx="1.5" />
      <path d="M14.5 5v38M24 5v38M33.5 5v38M5 14.5h38M5 24h38M5 33.5h38" strokeWidth="1" />
      <circle cx="14.5" cy="33.5" r="1.3" fill="currentColor" stroke="none" />
      <circle cx="33.5" cy="14.5" r="1.3" fill="currentColor" stroke="none" />
      <path d="M28.75 25.5 32.5 27l1.25 8.5h-10L25 27Z" fill="currentColor" fillOpacity=".9" strokeLinejoin="round" />
    </>
  ),
};

export default function JoinMotif({ name }) {
  const icon = icons[name];
  if (!icon) return null;
  return (
    <svg
      className="join-point__icon"
      viewBox="0 0 48 48"
      width="48"
      height="48"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {icon}
    </svg>
  );
}
