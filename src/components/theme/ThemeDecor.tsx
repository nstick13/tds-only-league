/**
 * Decorative layers for the themes that are more than a palette. Every
 * piece is rendered for every theme and hidden by default; globals.css
 * shows the ones that belong to the active <html data-theme>. Rendering all
 * of them (instead of picking on the server) lets the Settings picker swap
 * themes instantly without a reload. Purely visual: aria-hidden, no clicks.
 */
export function ThemeDecor() {
  return (
    <div className="theme-decor" aria-hidden="true">
      {/* Chalkboard: a wood frame round the board and a half-erased play. */}
      <div className="decor decor-chalk-frame" />
      <svg
        className="decor decor-chalk-play"
        viewBox="0 0 1600 1000"
        preserveAspectRatio="xMidYMid slice"
      >
        <defs>
          <filter id="chalk-rough">
            <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" result="n" />
            <feDisplacementMap in="SourceGraphic" in2="n" scale="4" />
          </filter>
          <filter id="chalk-smudge">
            <feGaussianBlur stdDeviation="28" />
          </filter>
          <marker
            id="chalk-arrow"
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerWidth="7"
            markerHeight="7"
            orient="auto-start-reverse"
          >
            <path d="M0 0 L10 5 L0 10" fill="none" stroke="currentColor" strokeWidth="1.6" />
          </marker>
        </defs>

        {/* Eraser smudges where an older play was wiped off. */}
        <g filter="url(#chalk-smudge)" fill="#fff" opacity="0.05">
          <ellipse cx="1250" cy="230" rx="260" ry="90" />
          <ellipse cx="330" cy="820" rx="220" ry="70" />
        </g>

        <g
          filter="url(#chalk-rough)"
          stroke="currentColor"
          fill="none"
          strokeWidth="4"
          strokeLinecap="round"
        >
          {/* Line of scrimmage */}
          <path d="M80 560 H1520" strokeDasharray="22 18" opacity="0.7" />

          {/* Offense: line, TE, QB, RB, two wideouts */}
          {[720, 760, 800, 840, 880].map((x) => (
            <circle key={x} cx={x} cy={600} r="15" />
          ))}
          <circle cx="930" cy="605" r="15" />
          <circle cx="800" cy="665" r="15" />
          <circle cx="800" cy="740" r="15" />
          <circle cx="300" cy="600" r="15" />
          <circle cx="1300" cy="600" r="15" />

          {/* Defense */}
          {[
            [740, 510],
            [800, 510],
            [860, 510],
            [650, 420],
            [800, 410],
            [950, 420],
            [300, 470],
            [1300, 470],
            [600, 250],
            [1000, 250],
          ].map(([x, y]) => (
            <path key={`${x}-${y}`} d={`M${x - 13} ${y - 13} L${x + 13} ${y + 13} M${x + 13} ${y - 13} L${x - 13} ${y + 13}`} />
          ))}

          {/* Routes */}
          <path d="M300 582 V330 Q300 300 340 290 L560 250" markerEnd="url(#chalk-arrow)" />
          <path d="M1300 582 V140" markerEnd="url(#chalk-arrow)" />
          <path d="M930 588 Q1000 470 1120 450 L1180 445" markerEnd="url(#chalk-arrow)" />
          <path d="M815 740 Q1000 760 1080 640 L1110 560" markerEnd="url(#chalk-arrow)" />
          <path d="M800 680 Q770 700 790 720" strokeDasharray="6 8" />
        </g>

        <g className="decor-chalk-scrawl" fill="currentColor" stroke="none">
          <text x="110" y="140" fontSize="54" transform="rotate(-4 110 140)">
            PLAY 47 — Z POST
          </text>
          <text x="1120" y="900" fontSize="44" transform="rotate(3 1120 900)">
            TDs ONLY!!
          </text>
          <text x="1170" y="960" fontSize="30" transform="rotate(3 1170 960)">
            (no FGs. ever.)
          </text>
        </g>
      </svg>

      {/* Box Score: a coffee ring on the morning paper. */}
      <svg className="decor decor-coffee" viewBox="0 0 200 200">
        <circle cx="100" cy="100" r="78" fill="none" stroke="#6b4a2b" strokeWidth="9" opacity="0.13" />
        <circle cx="100" cy="100" r="72" fill="none" stroke="#6b4a2b" strokeWidth="3" opacity="0.08" />
        <path d="M30 120 Q22 150 40 168" fill="none" stroke="#6b4a2b" strokeWidth="6" opacity="0.07" />
      </svg>

      {/* Arcade: sunset, neon grid floor, CRT glass. */}
      <div className="decor decor-arcade-sun" />
      <div className="decor decor-arcade-grid" />
      <div className="decor decor-crt" />
    </div>
  );
}
