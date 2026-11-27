/** A golden gift bow with a few twinkling sparkles. Gradients are defined once in <GoldDefs />. */
export function Bow() {
  return (
    <svg className="bow" viewBox="0 0 100 70" aria-hidden="true" focusable="false">
      {/* ribbon tails */}
      <path d="M46 42 L33 68 L41 63 L46 70 L50 44 Z" fill="url(#gold-ribbon)" stroke="#a87a22" strokeWidth="1" />
      <path d="M54 42 L67 68 L59 63 L54 70 L50 44 Z" fill="url(#gold-ribbon)" stroke="#a87a22" strokeWidth="1" />
      {/* loops */}
      <path d="M50 38 C 32 8, 4 12, 11 34 C 17 52, 38 48, 50 38 Z" fill="url(#gold-loop)" stroke="#a87a22" strokeWidth="1.2" />
      <path d="M50 38 C 68 8, 96 12, 89 34 C 83 52, 62 48, 50 38 Z" fill="url(#gold-loop)" stroke="#a87a22" strokeWidth="1.2" />
      {/* inner shading of the loops */}
      <path d="M47 37 C 34 20, 18 20, 20 32 C 23 42, 37 42, 47 37 Z" fill="#c8962e" opacity="0.45" />
      <path d="M53 37 C 66 20, 82 20, 80 32 C 77 42, 63 42, 53 37 Z" fill="#c8962e" opacity="0.45" />
      {/* knot */}
      <ellipse cx="50" cy="39" rx="8.5" ry="7.5" fill="url(#gold-knot)" stroke="#a87a22" strokeWidth="1.2" />
      {/* glitter */}
      <path className="bow__sparkle" d="M24 18 l1.6 4.4 l4.4 1.6 l-4.4 1.6 l-1.6 4.4 l-1.6 -4.4 l-4.4 -1.6 l4.4 -1.6 Z" />
      <path className="bow__sparkle" d="M78 16 l1.3 3.7 l3.7 1.3 l-3.7 1.3 l-1.3 3.7 l-1.3 -3.7 l-3.7 -1.3 l3.7 -1.3 Z" />
      <path className="bow__sparkle" d="M52 30 l1 3 l3 1 l-3 1 l-1 3 l-1 -3 l-3 -1 l3 -1 Z" />
    </svg>
  );
}

/** Shared gold gradients for every bow on the page. */
export function GoldDefs() {
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="gold-loop" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff4c2" />
          <stop offset="0.45" stopColor="#f2c94c" />
          <stop offset="1" stopColor="#c8962e" />
        </linearGradient>
        <linearGradient id="gold-ribbon" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#c8962e" />
          <stop offset="0.5" stopColor="#ffe48a" />
          <stop offset="1" stopColor="#c8962e" />
        </linearGradient>
        <radialGradient id="gold-knot" cx="0.4" cy="0.35" r="0.7">
          <stop offset="0" stopColor="#fff8d6" />
          <stop offset="0.5" stopColor="#f2c94c" />
          <stop offset="1" stopColor="#b8862b" />
        </radialGradient>
      </defs>
    </svg>
  );
}
