import { useId } from "react";
import type { FigureName } from "@/data/mathcheck";

/*
 * Drawings of the Kurzgymnasium check and its follow-ups. The viewBox is about
 * 320 wide and the drawing uses the card padding on phones, so 16px labels render
 * at 13px or more on a 320px screen. Each text alternative gives the same
 * information as the drawing, not the solution.
 */
const line = "stroke-academy-navy";
const grid = "stroke-academy-line";
const label = "fill-academy-navy text-[16px]";

function Speicher() {
  const x = (t: number) => 44 + t * 22;
  const y = (v: number) => 276 - v * 0.4;
  const dots = [[2, 120], [4, 240], [5, 300], [6, 360], [8, 480], [3, 480], [6, 360], [9, 240], [12, 120]];
  return (
    <>
      {Array.from({ length: 13 }, (_, t) => (
        <g key={t}>
          <path d={`M${x(t)} ${y(0)}V${y(600)}`} className={grid} />
          <text x={x(t)} y={y(0) + 20} textAnchor="middle" className={label}>{t}</text>
        </g>
      ))}
      {Array.from({ length: 11 }, (_, i) => i * 60).map((v) => (
        <g key={v}>
          <path d={`M${x(0)} ${y(v)}H${x(12)}`} className={grid} />
          <text x={x(0) - 8} y={y(v) + 5} textAnchor="end" className={label}>{v}</text>
        </g>
      ))}
      <path d={`M${x(0)} ${y(600) - 8}V${y(0)}H${x(12) + 6}`} fill="none" className={line} strokeWidth="1.5" />
      <path d={`M${x(0)} ${y(0)}L${x(10)} ${y(600)}`} className="stroke-[var(--brand-deep)]" strokeWidth="3" />
      <path d={`M${x(0)} ${y(600)}L${x(12)} ${y(120)}`} className={line} strokeWidth="3" strokeDasharray="7 5" />
      {dots.map(([t, v], i) => <circle key={i} cx={x(t)} cy={y(v)} r="3.5" className="fill-academy-white stroke-academy-navy" strokeWidth="2" />)}
      <text x="4" y="16" className={label}>Wassermenge (l)</text>
      <text x={x(6)} y="318" textAnchor="middle" className={label}>Zeit (min)</text>
      <path d="M10 342H44" className="stroke-[var(--brand-deep)]" strokeWidth="3" />
      <text x="50" y="348" className={label}>Pumpe füllt</text>
      <path d="M164 342H198" className={line} strokeWidth="3" strokeDasharray="7 5" />
      <text x="204" y="348" className={label}>Abfluss leert</text>
    </>
  );
}

/*
 * Task 8, drawn to scale at 12 units per cm. The whole construction (rectangle 20 by
 * 11 cm, inscribed parallelogram) is turned so that the side belonging to h is
 * horizontal: x' = 0.8x - 0.6y, y' = 0.6x + 0.8y. Both views use these points.
 */
const task8 = {
  parallelogram: ["-43.2,57.6", "76.8,57.6", "156,192", "36,192"],
  rectangle: ["0,0", "192,144", "112.8,249.6", "-79.2,105.6"],
  side: "M-43.2 57.6L76.8 57.6",
  height: "M52.8 57.6L52.8 192",
  rightAngles: ["63.8,57.6 63.8,68.6 52.8,68.6", "63.8,192 63.8,181 52.8,181"],
  sizes: [
    ["8 cm", 42, 24, "start"], ["12 cm", 138, 96, "start"],
    ["5 cm", 179, 184, "start"], ["6 cm", 139, 236, "start"],
    ["8 cm", 71, 238, "end"], ["12 cm", -25, 166, "end"],
    ["5 cm", -66, 78, "end"], ["6 cm", -26, 25, "end"],
  ] as const,
  // Incircle centres of the corner triangles, in the order of the rectangle corners.
  corners: [[4.8, 33.6], [158.4, 148.8], [108, 216], [-45.6, 100.8]],
};

/** Opposite corner triangles are congruent: I has legs 8 and 6 cm, II has 12 and 5 cm. */
const pairs = [
  { mark: "I", fill: "fill-[#fbecc8]", swatch: "bg-[#fbecc8]", text: "Katheten 8 cm und 6 cm: je 24 cm²" },
  { mark: "II", fill: "fill-[#e4dcf5]", swatch: "bg-[#e4dcf5]", text: "Katheten 12 cm und 5 cm: je 30 cm²" },
];

function Parallelogramm({ solved = false }: { solved?: boolean } = {}) {
  const { parallelogram, rectangle } = task8;
  const bold = `${label} font-semibold`;
  return (
    <>
      {solved &&
        rectangle.map((corner, i) => <polygon key={corner} data-pair={pairs[i % 2].mark} points={`${corner} ${parallelogram[i]} ${parallelogram[(i + 1) % 4]}`} className={pairs[i % 2].fill} />)}
      <polygon points={parallelogram.join(" ")} className="fill-[var(--brand-tint)] stroke-[var(--brand-deep)]" strokeWidth="2" />
      <polygon points={rectangle.join(" ")} fill="none" className={line} strokeWidth="1.5" />
      <path d={task8.side} className={line} strokeWidth="5.5" strokeLinecap="round" />
      <path d={task8.height} className="stroke-[var(--brand-deep)]" strokeWidth="3.5" />
      {task8.rightAngles.map((points) => <polyline key={points} points={points} fill="none" className={line} strokeWidth="1.5" />)}
      {task8.sizes.map(([t, a, b, anchor], i) => <text key={i} x={a} y={b} textAnchor={anchor} className={label}>{t}</text>)}
      {solved ? (
        <>
          {task8.corners.map(([x, y], i) => <text key={i} x={x} y={y + 5.5} textAnchor="middle" className={bold}>{pairs[i % 2].mark}</text>)}
          <text x="6" y="79" textAnchor="middle" className={bold}>10 cm</text>
          <text className={bold}>
            <tspan x="61" y="121"><tspan className="italic">h</tspan> =</tspan>
            <tspan x="61" y="141">11,2 cm</tspan>
          </text>
        </>
      ) : (
        <text x="62" y="131" className={`${bold} italic`}>h</text>
      )}
    </>
  );
}

function ParallelogrammLoesung() {
  return <Parallelogramm solved />;
}

function Legend() {
  return (
    <ul className="!mb-3 !mt-2 !list-none space-y-1 !pl-0 text-sm text-academy-navy">
      {pairs.map((p) => (
        <li key={p.mark} className="flex items-center gap-2">
          <span className={`inline-flex h-6 w-8 shrink-0 items-center justify-center rounded border border-academy-navy font-semibold ${p.swatch}`}>{p.mark}</span>
          {p.text}
        </li>
      ))}
    </ul>
  );
}

function Becken() {
  const x = (t: number) => 48 + t * 43;
  const y = (v: number) => 178 - v * 1.15;
  return (
    <>
      {Array.from({ length: 7 }, (_, t) => (
        <g key={t}>
          <path d={`M${x(t)} ${y(0)}V${y(120)}`} className={grid} />
          <text x={x(t)} y={y(0) + 20} textAnchor="middle" className={label}>{t}</text>
        </g>
      ))}
      {Array.from({ length: 7 }, (_, i) => i * 20).map((v) => (
        <g key={v}>
          <path d={`M${x(0)} ${y(v)}H${x(6)}`} className={grid} />
          <text x={x(0) - 8} y={y(v) + 5} textAnchor="end" className={label}>{v}</text>
        </g>
      ))}
      <path d={`M${x(0)} ${y(120) - 8}V${y(0)}H${x(6) + 8}`} fill="none" className={line} strokeWidth="1.5" />
      <path d={`M${x(0)} ${y(120)}L${x(6)} ${y(60)}`} className="stroke-[var(--brand-deep)]" strokeWidth="3" />
      {[0, 2, 4, 6].map((t) => <circle key={t} cx={x(t)} cy={y(120 - t * 10)} r="3.5" className="fill-academy-white stroke-academy-navy" strokeWidth="2" />)}
      <text x="4" y="16" className={label}>Wassermenge (l)</text>
      <text x={x(3)} y="221" textAnchor="middle" className={label}>Zeit (min)</text>
    </>
  );
}

function Schraeg() {
  // 16 units per cm: the thick side is 10 cm, the helper triangle 8 and 6 cm, h 12 cm.
  return (
    <>
      <path d="M36 128H196L340 320H180Z" fill="#eef4fa" stroke="#17324d" strokeWidth="2.5" />
      <path d="M36 128H196" fill="none" stroke="#17324d" strokeWidth="5.5" strokeLinecap="round" />
      <path d="M36 128L138.4 51.2L196 128" fill="none" stroke="#526477" strokeWidth="2" strokeDasharray="5 5" />
      <path d="M128.8 58.4L136 68L145.6 60.8" fill="none" stroke="#526477" strokeWidth="1.7" />
      <path d="M190 128V320" fill="none" stroke="#126b80" strokeWidth="2.5" />
      <path d="M176 128V142H190M204 320V306H190" fill="none" stroke="#126b80" strokeWidth="1.8" />
      <g fontFamily="system-ui, sans-serif" fontSize="17" fill="#17324d">
        <text x="58" y="78">8 cm</text>
        <text x="179" y="82">6 cm</text>
        <text x="204" y="232" fontStyle="italic" fill="#126b80">h</text>
      </g>
    </>
  );
}

function Gitter() {
  const s = 70;
  const match = (x1: number, y1: number, x2: number, y2: number) => {
    // Shortened at both ends so that the single matches stay countable.
    const dx = Math.sign(x2 - x1) * 6;
    const dy = Math.sign(y2 - y1) * 6;
    return <line key={`${x1}-${y1}-${x2}-${y2}`} x1={x1 + dx} y1={y1 + dy} x2={x2 - dx} y2={y2 - dy} className={line} strokeWidth="5" strokeLinecap="round" />;
  };
  const xs = [0, 1, 2, 3].map((i) => 55 + i * s);
  const ys = [0, 1, 2].map((i) => 14 + i * s);
  return (
    <>
      {ys.flatMap((y) => xs.slice(1).map((x, i) => match(xs[i], y, x, y)))}
      {xs.flatMap((x) => ys.slice(1).map((y, i) => match(x, ys[i], x, y)))}
      <text x="160" y="182" textAnchor="middle" className={label}>Beispiel: 2 Reihen, 3 Spalten</text>
    </>
  );
}

const figures = {
  speicher: {
    box: "0 0 322 356",
    draw: Speicher,
    alt: "Grafik mit zwei Geraden. x-Achse: Zeit (min). y-Achse: Wassermenge (l) von 0 bis 600, Zeitachse von 0 bis 12. Die durchgezogene Linie «Pumpe füllt» geht von (0 | 0) nach (10 | 600), markierte Punkte: (2 | 120), (4 | 240), (5 | 300), (6 | 360), (8 | 480). Die gestrichelte Linie «Abfluss leert» ist von (0 | 600) bis (12 | 120) gezeichnet, markierte Punkte: (3 | 480), (6 | 360), (9 | 240), (12 | 120).",
  },
  parallelogramm: {
    box: "-108 -6 328 262",
    draw: Parallelogramm,
    size: "max-w-[400px] sm:mx-auto",
    alt: "Abbildung. Ein schräg liegendes Rechteck mit einem einbeschriebenen Parallelogramm; auf jeder Rechteckseite liegt eine Ecke. Die obere Parallelogrammseite ist waagrecht und dick gezeichnet, die untere ist parallel dazu. Die Höhe h verläuft senkrecht zwischen diesen beiden Seiten, mit rechtem Winkel an beiden Enden. Zwischen Parallelogramm und Rechteck liegen vier rechtwinklige Eckdreiecke. Ihre beiden kurzen Seiten liegen auf dem Rechteck und messen: über der oberen Seite 6 cm und 8 cm, rechts 12 cm und 5 cm, unter der unteren Seite 6 cm und 8 cm, links 12 cm und 5 cm.",
  },
  "parallelogramm-loesung": {
    box: "-108 -6 328 262",
    draw: ParallelogrammLoesung,
    legend: Legend,
    size: "max-w-[400px] sm:mx-auto",
    alt: "Lösungsabbildung zum Parallelogramm im Rechteck. Die waagrechte obere Parallelogrammseite ist dick gezeichnet und misst 10 cm. Die Höhe h = 11,2 cm steht senkrecht zwischen ihr und der parallelen Gegenseite. Die vier Eckdreiecke bilden zwei Paare: Die beiden Dreiecke I mit Katheten 8 cm und 6 cm, über der oberen und unter der unteren Seite, haben je 24 cm². Die beiden Dreiecke II mit Katheten 12 cm und 5 cm, rechts und links, haben je 30 cm².",
  },
  becken: {
    box: "0 0 322 228",
    draw: Becken,
    alt: "Grafik. x-Achse: Zeit (min) von 0 bis 6. y-Achse: Wassermenge (l) von 0 bis 120. Eine Gerade von (0 | 120) nach (6 | 60), markierte Punkte: (0 | 120), (2 | 100), (4 | 80), (6 | 60).",
  },
  schraeg: {
    // cropped to the drawing, so the labels stay large enough on phones
    box: "28 44 320 284",
    draw: Schraeg,
    size: "max-w-[400px] sm:mx-auto",
    title: "Parallelogramm mit Grundseite und Höhe h",
    alt: "Die dick gezeichnete obere Grundseite ist die Hypotenuse eines gestrichelten rechtwinkligen Dreiecks. Die linke Kathete misst 8 cm, die rechte Kathete 6 cm. Die Höhe h verbindet die obere Grundseite senkrecht mit der unteren, parallelen Seite.",
  },
  gitter: {
    box: "0 0 320 190",
    draw: Gitter,
    alt: "Abbildung. Beispiel eines Streichholzgitters mit zwei Reihen und drei Spalten von Einheitsquadraten. Jede Quadratseite ist ein Streichholz; benachbarte Quadrate teilen sich das Streichholz zwischen ihnen.",
  },
};

export function Figure({ name }: { name: FigureName }) {
  const id = useId();
  const figure: { box: string; draw: () => React.ReactNode; alt: string; title?: string; size?: string; legend?: () => React.ReactNode } = figures[name];
  const { box, draw: Drawing, alt, title, size = "max-w-md sm:mx-0", legend: Below } = figure;
  return (
    <>
      <svg
        viewBox={box}
        preserveAspectRatio="xMidYMid meet"
        role="img"
        {...(title ? { "aria-labelledby": `${id}title ${id}desc` } : { "aria-label": alt })}
        className={`-mx-3 mt-3 block h-auto w-[calc(100%+1.5rem)] sm:w-full ${size}`}
      >
        {title && <title id={`${id}title`}>{title}</title>}
        {title && <desc id={`${id}desc`}>{alt}</desc>}
        <Drawing />
      </svg>
      {Below && <Below />}
    </>
  );
}
