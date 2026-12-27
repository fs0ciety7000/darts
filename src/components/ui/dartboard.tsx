const SEGMENTS = Array.from({ length: 20 }, (_, i) => i);
// Outer radius and band width of each scoring ring, on a 200-unit board.
const BEDS = [
  { r: 95, w: 7, ring: true }, // doubles
  { r: 88, w: 29, ring: false },
  { r: 59, w: 7, ring: true }, // triples
  { r: 52, w: 41, ring: false },
];

/** Decorative dartboard drawn from the theme colours. */
export function Dartboard({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 200" className={className} aria-hidden>
      <circle cx="100" cy="100" r="100" fill="#091511" />
      {BEDS.map(({ r, w, ring }) => {
        const mid = r - w / 2;
        const arc = (2 * Math.PI * mid) / 20;
        return SEGMENTS.map((i) => (
          <circle
            key={`${r}-${i}`}
            cx="100"
            cy="100"
            r={mid}
            fill="none"
            strokeWidth={w}
            stroke={ring ? (i % 2 ? '#1f7a54' : '#c23b31') : i % 2 ? '#f2e2b4' : '#14251f'}
            strokeDasharray={`${arc.toFixed(3)} 1000`}
            transform={`rotate(${i * 18 - 99} 100 100)`}
          />
        ));
      })}
      <circle cx="100" cy="100" r="11" fill="#1f7a54" />
      <circle cx="100" cy="100" r="5" fill="#c23b31" />
    </svg>
  );
}
