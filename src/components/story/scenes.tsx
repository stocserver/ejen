// Paper-cut scenes for the home-page SPEY story. Drawn on a 1600×900 canvas; on phones the stage
// crops to 4:3, so everything that matters stays between x=200 and x=1400.
// CSS classes (pl, sway, wave, …) set transforms, and a CSS transform replaces an element's
// transform attribute — so animated classes only go on groups without a transform attribute.
import type { CSSProperties, ReactNode } from "react";

/** One sheet of paper: rises into place in order `i` when its scene opens. */
function Layer({ i, flat = false, children }: { i: number; flat?: boolean; children: ReactNode }) {
  return (
    <g className="pl" style={{ "--i": i } as CSSProperties} filter={flat ? undefined : "url(#paper-shadow)"}>
      {children}
    </g>
  );
}

/** Places a shared shape (from StoryDefs) with an optional ambient motion class. */
function Piece({ href, at, motion, color, delay }: { href: string; at: string; motion?: string; color?: string; delay?: number }) {
  return (
    <g transform={at}>
      <g className={motion} style={delay ? { animationDelay: `${delay}s` } : undefined}>
        <use href={href} color={color} />
      </g>
    </g>
  );
}

function star(cx: number, cy: number, R: number, r: number) {
  const pts = Array.from({ length: 10 }, (_, k) => {
    const a = ((-90 + k * 36) * Math.PI) / 180;
    const rad = k % 2 === 0 ? R : r;
    return `${(cx + rad * Math.cos(a)).toFixed(1)} ${(cy + rad * Math.sin(a)).toFixed(1)}`;
  });
  return `M${pts.join(" L")}Z`;
}

const KERNELS = Array.from({ length: 6 }, (_, k) => -178 - k * 12);
const SUN_RAYS = Array.from({ length: 16 }, (_, k) => k * 22.5);
const BURST = Array.from({ length: 18 }, (_, k) => k * 20);
const PALM_FRONDS = [-170, -135, -100, -60, -20, 15];
const CONTAINERS = ["#b08d57", "#e9dfcc", "#2a241e", "#5f8f9c", "#c2713f"];

export function StoryDefs() {
  return (
    <defs>
      <filter id="paper-shadow" x="-10%" y="-10%" width="120%" height="135%">
        <feDropShadow dx="0" dy="6" stdDeviation="6" floodColor="#1a120b" floodOpacity="0.3" />
      </filter>
      <radialGradient id="still-glow">
        <stop offset="0" stopColor="#f2a65a" stopOpacity="0.45" />
        <stop offset="1" stopColor="#f2a65a" stopOpacity="0" />
      </radialGradient>
      <clipPath id="saltire-clip">
        <rect width="72" height="48" />
      </clipPath>
      <clipPath id="cask-window">
        <rect x="706" y="156" width="188" height="168" />
      </clipPath>

      {/* Barley stalk, base at 0,0, about 300 tall; coloured with `color`. */}
      <g id="stalk">
        <path d="M0 0 Q -6 -90 6 -170" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" />
        <path d="M-1 -70 Q -40 -95 -52 -140 Q -18 -112 2 -92 Z" fill="currentColor" />
        {KERNELS.map((y) => (
          <g key={y} fill="currentColor">
            <ellipse cx="-1" cy={y} rx="6" ry="11" transform={`rotate(-22 -1 ${y})`} />
            <ellipse cx="15" cy={y - 5} rx="6" ry="11" transform={`rotate(22 15 ${y - 5})`} />
          </g>
        ))}
        <ellipse cx="8" cy="-252" rx="5" ry="10" fill="currentColor" />
        <path d="M8 -258 L 4 -306 M14 -246 L 32 -292 M1 -240 L -18 -284" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      </g>

      <g id="saltire">
        <rect width="72" height="48" fill="#0065bd" />
        <path d="M0 0 L72 48 M72 0 L0 48" stroke="#f7f2e8" strokeWidth="9" clipPath="url(#saltire-clip)" />
      </g>

      <g id="cloud">
        <circle cx="40" cy="0" r="40" />
        <circle cx="95" cy="-22" r="54" />
        <circle cx="155" cy="0" r="42" />
        <rect x="40" y="-10" width="115" height="52" />
      </g>

      {/* Cask seen end-on, radius 100; wood coloured with `color`. */}
      <g id="cask">
        <circle r="100" fill="currentColor" />
        <path d="M-60 -78 V 78 M-20 -96 V 96 M20 -96 V 96 M60 -78 V 78" stroke="#000" strokeOpacity="0.16" strokeWidth="3" />
        <circle r="76" fill="none" stroke="#000" strokeOpacity="0.2" strokeWidth="3" />
        <circle r="93" fill="none" stroke="#2a1c12" strokeWidth="10" />
      </g>

      {/* Pot still, base centre at 0,0. */}
      <g id="still">
        <path d="M-18 -302 C -20 -356 -14 -416 -8 -470 L 8 -470 C 14 -416 20 -356 18 -302 Z" fill="#c2713f" />
        <path d="M-140 0 C -184 -76 -164 -160 -92 -200 C -52 -222 -24 -250 -18 -302 L 18 -302 C 24 -250 52 -222 92 -200 C 164 -160 184 -76 140 0 Z" fill="#c2713f" />
        <path d="M-108 -16 C -136 -76 -120 -140 -66 -172 C -86 -124 -92 -66 -76 -16 Z" fill="#e39c64" />
        <ellipse cy="-116" rx="156" ry="12" fill="none" stroke="#8a4826" strokeWidth="6" />
        <rect x="-132" y="-10" width="264" height="16" rx="4" fill="#6b3a20" />
      </g>

      <g id="palm">
        <path d="M0 0 Q 8 -60 -6 -124" fill="none" stroke="currentColor" strokeWidth="8" strokeLinecap="round" />
        {PALM_FRONDS.map((a) => (
          <path key={a} d="M0 0 Q 34 -22 78 4 Q 36 -6 0 7 Z" transform={`translate(-6 -124) rotate(${a})`} fill="currentColor" />
        ))}
      </g>
    </defs>
  );
}

/** 1 — Barley in the Scottish hills. */
function Barley() {
  return (
    <>
      <rect width="1600" height="900" fill="#efe1c1" />
      <Layer i={0}>
        <g transform="translate(1130 290)">
          <g className="spin">
            {SUN_RAYS.map((a) => (
              <path key={a} d="M-9 -138 L0 -196 L9 -138 Z" transform={`rotate(${a})`} fill="#f7ead0" />
            ))}
          </g>
        </g>
        <circle cx="1130" cy="290" r="124" fill="#f6e6c3" />
        <circle cx="1130" cy="290" r="106" fill="#fbf3df" />
      </Layer>
      <Layer i={1}>
        <path d="M-20 520 C 160 440 340 440 520 482 C 700 524 840 404 1030 412 C 1210 420 1360 486 1620 442 V900 H-20 Z" fill="#c5c9a0" />
      </Layer>
      <Layer i={2}>
        <rect x="298" y="468" width="5" height="108" fill="#4a3a28" />
        <use href="#saltire" x="303" y="470" />
        <path d="M-20 610 C 140 548 330 548 520 596 C 720 646 880 556 1090 556 C 1290 556 1430 624 1620 586 V900 H-20 Z" fill="#9aab7e" />
      </Layer>
      <Layer i={3}>
        <path d="M-20 700 C 280 656 580 690 800 676 C 1050 660 1300 646 1620 688 V900 H-20 Z" fill="#dcb76c" />
      </Layer>
      <Layer i={4} flat>
        {Array.from({ length: 20 }, (_, k) => (
          <Piece key={k} href="#stalk" color="#b58b44" motion="sway" delay={-(k % 5) * 0.7} at={`translate(${90 + k * 76} ${716 + (k % 3) * 8}) scale(0.5)`} />
        ))}
      </Layer>
      <Layer i={5}>
        <path d="M-20 790 C 260 744 520 776 800 764 C 1080 752 1340 734 1620 776 V900 H-20 Z" fill="#c79c51" />
      </Layer>
      <Layer i={6}>
        <Piece href="#stalk" color="#7f5f2c" motion="sway" at="translate(230 910) scale(1.1)" />
        <Piece href="#stalk" color="#8d6a33" motion="sway" delay={-1.2} at="translate(285 915) scale(1.3) rotate(6)" />
        <Piece href="#stalk" color="#7f5f2c" motion="sway" delay={-2.1} at="translate(1330 915) scale(1.2) rotate(-5)" />
        <Piece href="#stalk" color="#8d6a33" motion="sway" delay={-0.6} at="translate(1385 910) scale(1)" />
      </Layer>
    </>
  );
}

/** 2 — Malting and fermenting: a distillery with a kiln by the water. */
function Malting() {
  return (
    <>
      <rect width="1600" height="900" fill="#e4e2d4" />
      <Layer i={0}>
        <g className="cloud">
          <use href="#cloud" x="260" y="200" fill="#f4f1e6" />
          <use href="#cloud" x="1180" y="150" fill="#f4f1e6" />
        </g>
      </Layer>
      <Layer i={1}>
        <path d="M-20 470 C 200 398 420 418 600 452 C 820 492 980 380 1200 398 C 1380 414 1480 452 1620 430 V900 H-20 Z" fill="#b4bfa5" />
      </Layer>
      <Layer i={2}>
        <path d="M-20 572 C 200 528 420 546 640 566 C 860 586 1100 524 1300 532 C 1450 538 1530 560 1620 556 V900 H-20 Z" fill="#8c9f80" />
      </Layer>
      <Layer i={3}>
        {[0, -1.4, -2.8].map((d, k) => (
          <circle key={k} className="drift" style={{ animationDelay: `${d}s` }} cx="995" cy="296" r={18 + k * 6} fill="#f6f3ea" />
        ))}
        <rect x="560" y="500" width="360" height="164" fill="#f3eee2" />
        <path d="M540 502 L740 430 L940 502 Z" fill="#3d3633" />
        {[600, 650, 810, 860].map((x) => (
          <rect key={x} x={x} y="540" width="26" height="34" fill="#57504a" />
        ))}
        <rect x="720" y="592" width="40" height="72" fill="#3d3633" />
        <rect x="930" y="450" width="130" height="214" fill="#ebe4d4" />
        <path d="M905 456 Q 958 446 995 372 Q 1032 446 1085 456 Z" fill="#2f2a27" />
        <rect x="980" y="338" width="30" height="40" fill="#ebe4d4" />
        <path d="M966 342 Q 985 338 995 312 Q 1005 338 1024 342 Z" fill="#2f2a27" />
        <rect x="980" y="500" width="30" height="40" fill="#57504a" />
      </Layer>
      <Layer i={4}>
        <path d="M-20 690 C 300 652 600 682 900 672 C 1200 662 1400 642 1620 662 V900 H-20 Z" fill="#6f8963" />
        <path d="M300 712 C 282 650 300 606 330 590 L 322 566 L 382 566 L 374 590 C 404 606 424 650 408 712 Z" fill="#d8c39b" />
        <rect x="318" y="582" width="70" height="8" rx="3" fill="#8a6a3a" />
        <Piece href="#stalk" color="#b58b44" at="translate(342 574) scale(0.32) rotate(-16)" />
        <Piece href="#stalk" color="#a57d3c" at="translate(354 572) scale(0.36)" />
        <Piece href="#stalk" color="#b58b44" at="translate(366 574) scale(0.32) rotate(16)" />
      </Layer>
      <Layer i={5}>
        <g className="wave">
          <path d="M-120 752 C 160 716 460 766 760 742 C 1060 718 1300 758 1720 728 V900 H-120 Z" fill="#8fb1b3" />
        </g>
      </Layer>
      <Layer i={6}>
        <g className="wave wave-rev">
          <path d="M-120 806 C 200 780 480 826 800 802 C 1120 778 1380 814 1720 792 V900 H-120 Z" fill="#6894a0" />
        </g>
      </Layer>
      <Layer i={7}>
        <g className="wave">
          <path d="M-120 858 C 200 836 520 874 840 854 C 1160 834 1400 868 1720 848 V900 H-120 Z" fill="#4a7681" />
        </g>
      </Layer>
    </>
  );
}

/** 3 — The still house: copper pot stills and the spirit safe. */
function Stills() {
  return (
    <>
      <rect width="1600" height="900" fill="#33261e" />
      <Layer i={0} flat>
        {[330, 800, 1270].map((x) => (
          <g key={x}>
            <path d={`M${x - 90} 600 V 300 A 90 90 0 0 1 ${x + 90} 300 V 600 Z`} fill="#4b3a2e" />
            <path d={`M${x - 72} 586 V 304 A 72 72 0 0 1 ${x + 72} 304 V 586 Z`} fill="#d6ad6c" fillOpacity="0.5" />
            <path d={`M${x} 232 V 586 M${x - 72} 420 H ${x + 72}`} stroke="#4b3a2e" strokeWidth="8" />
          </g>
        ))}
      </Layer>
      <Layer i={1} flat>
        <circle className="glow" cx="800" cy="520" r="460" fill="url(#still-glow)" />
      </Layer>
      <Layer i={2}>
        <rect x="-20" y="712" width="1640" height="200" fill="#261c16" />
      </Layer>
      <Layer i={3}>
        <rect x="282" y="300" width="56" height="416" rx="10" fill="#a65d34" />
        {[380, 520, 640].map((y) => (
          <rect key={y} x="278" y={y} width="64" height="10" rx="3" fill="#7d4224" />
        ))}
        <path d="M560 252 Q 470 232 330 304" fill="none" stroke="#b0633a" strokeWidth="16" strokeLinecap="round" />
        <use href="#still" transform="translate(560 716)" />
      </Layer>
      <Layer i={4}>
        <rect x="1268" y="380" width="56" height="336" rx="10" fill="#a65d34" />
        {[460, 580, 660].map((y) => (
          <rect key={y} x="1264" y={y} width="64" height="10" rx="3" fill="#7d4224" />
        ))}
        <path d="M1040 336 Q 1130 320 1272 384" fill="none" stroke="#b0633a" strokeWidth="14" strokeLinecap="round" />
        <use href="#still" transform="translate(1040 716) scale(0.82)" />
      </Layer>
      <Layer i={5}>
        <path d="M740 606 Q 800 560 860 606 Z" fill="#b18b3c" />
        <rect x="740" y="600" width="120" height="88" rx="8" fill="#c9a24c" />
        <rect x="752" y="612" width="44" height="40" rx="3" fill="#f4e6b8" />
        <rect x="804" y="612" width="44" height="40" rx="3" fill="#f4e6b8" />
        <rect x="752" y="686" width="10" height="30" fill="#6b5a30" />
        <rect x="838" y="686" width="10" height="30" fill="#6b5a30" />
      </Layer>
      <Layer i={6}>
        <rect x="-20" y="780" width="1640" height="14" fill="#18110c" />
        <rect x="-20" y="850" width="1640" height="10" fill="#18110c" />
        {Array.from({ length: 11 }, (_, k) => (
          <rect key={k} x={40 + k * 156} y="780" width="14" height="140" fill="#18110c" />
        ))}
      </Layer>
    </>
  );
}

/** 4 — Maturing in oak casks while days and nights pass outside. */
function Casks() {
  return (
    <>
      <rect width="1600" height="900" fill="#2a2019" />
      <Layer i={0}>
        <rect x="690" y="140" width="220" height="200" rx="6" fill="#4a3a2d" />
        <g clipPath="url(#cask-window)">
          <rect className="sky" x="706" y="156" width="188" height="168" fill="#a9c8d8" />
          <g className="stars" fill="#f4efe0">
            <circle cx="740" cy="190" r="3" />
            <circle cx="860" cy="210" r="2.5" />
            <circle cx="770" cy="280" r="2" />
            <circle cx="840" cy="176" r="2" />
          </g>
          <g transform="translate(800 420)">
            <g className="orbit">
              <circle cy="-230" r="26" fill="#f6d27a" />
              <circle cy="230" r="26" fill="#f4efe0" />
            </g>
          </g>
        </g>
        <path d="M800 156 V 324 M706 240 H 894" stroke="#4a3a2d" strokeWidth="8" />
        <path d="M706 324 L 894 324 L 1010 766 L 590 766 Z" fill="#f3dca6" fillOpacity="0.06" />
      </Layer>
      <Layer i={1}>
        <rect x="-20" y="520" width="1640" height="18" fill="#5a3e29" />
        <rect x="-20" y="748" width="1640" height="18" fill="#5a3e29" />
      </Layer>
      <Layer i={2}>
        {[170, 300, 430, 1170, 1300, 1430].map((x) => (
          <use key={x} href="#cask" color="#6d4628" transform={`translate(${x} 458) scale(0.62)`} />
        ))}
      </Layer>
      <Layer i={3}>
        {[240, 430, 620, 810, 1000, 1190, 1380].map((x) => (
          <use key={x} href="#cask" color="#9a6434" transform={`translate(${x} 658) scale(0.9)`} />
        ))}
      </Layer>
      <Layer i={4}>
        <rect x="-20" y="766" width="1640" height="140" fill="#1d1510" />
      </Layer>
    </>
  );
}

/** 5 — SPEY. */
function Spey() {
  return (
    <>
      <rect width="1600" height="900" fill="#1d1712" />
      <Layer i={0} flat>
        <g transform="translate(800 470)">
          <g className="spin spin-slow">
            {BURST.map((a) => (
              <path key={a} d="M0 0 L-96 -1096 L96 -1096 Z" transform={`rotate(${a})`} fill="#2a2119" />
            ))}
          </g>
        </g>
      </Layer>
      <Layer i={1}>
        <circle cx="800" cy="470" r="320" fill="#b08d57" />
        <circle cx="800" cy="470" r="296" fill="#e9dfcc" />
        <circle cx="800" cy="470" r="280" fill="none" stroke="#b08d57" strokeWidth="2" />
      </Layer>
      <Layer i={2}>
        <Piece href="#stalk" color="#b08d57" motion="sway" at="translate(640 800) rotate(-26) scale(0.95)" />
        <Piece href="#stalk" color="#b08d57" motion="sway" delay={-1.5} at="translate(960 800) rotate(26) scale(0.95)" />
      </Layer>
      <Layer i={3}>
        <path d="M700 770 Q 688 770 688 754 L 688 440 Q 688 388 742 366 Q 772 352 776 322 L 776 262 L 824 262 L 824 322 Q 828 352 858 366 Q 912 388 912 440 L 912 754 Q 912 770 900 770 Z" fill="#7d4a22" />
        <path d="M702 756 L 702 452 Q 702 404 748 384 L 852 384 Q 898 404 898 452 L 898 756 Z" fill="#a8642c" />
        <path d="M884 452 L 884 730" stroke="#fff" strokeOpacity="0.22" strokeWidth="10" strokeLinecap="round" />
        <rect x="768" y="208" width="64" height="58" rx="6" fill="#17130f" />
        <rect x="768" y="252" width="64" height="8" fill="#b08d57" />
      </Layer>
      <Layer i={4}>
        <rect x="716" y="500" width="168" height="180" rx="6" fill="#f7f2e8" />
        <rect x="726" y="510" width="148" height="160" rx="4" fill="none" stroke="#b08d57" strokeWidth="2" />
        <text x="800" y="582" textAnchor="middle" fontSize="42" letterSpacing="5" fill="#17130f" className="font-wordmark">
          SPEY
        </text>
        <rect x="772" y="600" width="56" height="3" fill="#d03234" />
        <text x="800" y="630" textAnchor="middle" fontSize="12.5" letterSpacing="3" fill="#2a241e">
          SINGLE MALT
        </text>
        <text x="800" y="650" textAnchor="middle" fontSize="12.5" letterSpacing="3" fill="#2a241e">
          SCOTCH WHISKY
        </text>
      </Layer>
    </>
  );
}

/** 6 — From Scotland across the sea to Vietnam. */
function Voyage() {
  return (
    <>
      <rect width="1600" height="900" fill="#f2d7ae" />
      <Layer i={0}>
        <circle cx="980" cy="520" r="150" fill="#f0a560" />
      </Layer>
      <Layer i={1}>
        <g className="cloud">
          <use href="#cloud" x="300" y="210" fill="#fbeedb" />
          <use href="#cloud" x="1160" y="170" fill="#fbeedb" />
        </g>
      </Layer>
      <Layer i={2} flat>
        <path d="M250 440 Q 800 120 1330 450" fill="none" stroke="#d03234" strokeWidth="4" strokeDasharray="2 16" strokeLinecap="round" />
        <circle cx="250" cy="440" r="8" fill="#d03234" />
        <circle cx="1330" cy="450" r="8" fill="#d03234" />
      </Layer>
      <Layer i={3}>
        <rect x="248" y="452" width="4" height="70" fill="#4a3a28" />
        <use href="#saltire" transform="translate(252 454) scale(0.7)" />
        <path d="M-20 560 C 60 470 160 450 250 500 C 320 540 360 560 420 580 V620 H-20 Z" fill="#8e9f8a" />
      </Layer>
      <Layer i={4}>
        {[
          [1190, 40, 70],
          [1235, 30, 110],
          [1270, 36, 60],
          [1352, 44, 95],
          [1402, 32, 130],
          [1440, 50, 75],
        ].map(([x, w, h]) => (
          <rect key={x} x={x} y={560 - h} width={w} height={h + 10} fill="#7a6670" />
        ))}
        <path d="M1312 570 V 400 L 1329 356 L 1346 400 V 570 Z" fill="#7a6670" />
        <ellipse cx="1329" cy="418" rx="26" ry="6" fill="#7a6670" />
        <Piece href="#palm" color="#3e5444" motion="sway" at="translate(1100 580)" />
        <Piece href="#palm" color="#466049" motion="sway" delay={-1.8} at="translate(1138 584) scale(0.85)" />
        <rect x="1166" y="474" width="4" height="96" fill="#3a2e22" />
        <rect x="1170" y="476" width="60" height="40" fill="#da251d" />
        <path d={star(1200, 496, 12, 4.8)} fill="#ffcd00" />
        <path d="M1060 592 C 1120 562 1180 552 1260 554 L 1620 554 V 620 H1060 Z" fill="#5d7a5f" />
      </Layer>
      <Layer i={5}>
        <g className="wave">
          <path d="M-120 586 C 200 566 500 604 800 586 C 1100 568 1400 604 1720 584 V900 H-120 Z" fill="#6e9da9" />
        </g>
      </Layer>
      <Layer i={6}>
        <g className="voyage">
          <g className="bob">
            <rect x="600" y="488" width="28" height="34" fill="#17130f" />
            <rect x="600" y="496" width="28" height="6" fill="#d03234" />
            <rect x="585" y="520" width="60" height="92" fill="#f7f2e8" />
            <rect x="592" y="532" width="46" height="10" fill="#2a241e" />
            {CONTAINERS.map((c, k) => (
              <rect key={`b${k}`} x={660 + k * 62} y="578" width="58" height="34" fill={c} />
            ))}
            {CONTAINERS.slice(0, 4).map((_, k) => (
              <rect key={`t${k}`} x={691 + k * 62} y="542" width="58" height="34" fill={CONTAINERS[(k + 2) % 5]} />
            ))}
            <rect x="948" y="560" width="4" height="52" fill="#2a241e" />
            <path d="M560 612 L 980 612 L 950 676 L 590 676 Z" fill="#d03234" />
            <path d="M583 662 L 956 662 L 950 676 L 590 676 Z" fill="#8f2224" />
          </g>
        </g>
      </Layer>
      <Layer i={7}>
        <g className="wave wave-rev">
          <path d="M-120 652 C 220 632 520 672 840 652 C 1160 632 1400 666 1720 646 V900 H-120 Z" fill="#4f8494" />
        </g>
      </Layer>
      <Layer i={8}>
        <g className="wave">
          <path d="M-120 742 C 220 718 540 760 860 738 C 1180 716 1420 752 1720 732 V900 H-120 Z" fill="#3a6c7b" />
        </g>
      </Layer>
      <Layer i={9} flat>
        <g className="bob">
          <path d="M560 250 q 14 -12 28 0 q 14 -12 28 0 M612 284 q 11 -9 22 0 q 11 -9 22 0" fill="none" stroke="#2a241e" strokeWidth="3" strokeLinecap="round" />
        </g>
      </Layer>
    </>
  );
}

export const STORY_SCENES = [Barley, Malting, Stills, Casks, Spey, Voyage];
