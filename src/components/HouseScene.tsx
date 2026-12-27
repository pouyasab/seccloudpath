/**
 * Huset er gjennomgangsfiguren på nettsiden: et snitt gjennom et kontorbygg der
 * hver del svarer til en tjeneste. <HouseSymbol /> legges én gang på siden, og
 * <HouseView /> viser hele tegningen eller et utsnitt av den.
 */

const c = {
  navy: "#0a2350",
  deep: "#0f3170",
  blue: "#0b5cad",
  sky: "#c4e2f6",
  red: "#c8382a",
  redDark: "#a32a1f",
  room: "#fff3dc",
  roomShade: "#fbe3bb",
  wood: "#d79a5b",
  woodDark: "#a96f37",
  white: "#ffffff",
  stone: "#8fa9cc",
  leaf: "#2f7a5b",
  leafDark: "#1f5c45"
};

function Standing({
  x,
  y,
  top,
  legs = c.navy,
  skin = "#efc09a",
  hair = "#4a2c1a",
  arm = 1
}: {
  x: number;
  y: number;
  top: string;
  legs?: string;
  skin?: string;
  hair?: string;
  arm?: 1 | -1;
}) {
  return (
    <g transform={`translate(${x} ${y}) scale(${arm} 1)`}>
      <path d="M-7-31h13l1 31H2L-.5-22-4 0h-5z" fill={legs} />
      <path d="M-8-51q0-6 6-6h4q6 0 6 6v22H-8z" fill={top} />
      <path d="M4-51 15-39l7-3" fill="none" stroke={top} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="23.500" cy="-42.500" r="2.800" fill={skin} />
      <path d="M-2-61h4v6h-4z" fill={skin} />
      <circle cx=".5" cy="-65" r="6.500" fill={skin} />
      <path d="M-6.500-63q-1-10 7-10 6 0 7 5-6 2-9 1-1 5-5 4z" fill={hair} />
    </g>
  );
}

function Sitting({
  x,
  y,
  top,
  skin = "#efc09a",
  hair = "#4a2c1a",
  face = 1
}: {
  x: number;
  y: number;
  top: string;
  skin?: string;
  hair?: string;
  face?: 1 | -1;
}) {
  return (
    <g transform={`translate(${x} ${y}) scale(${face} 1)`}>
      <path d="M-13-40v22H4M-5-18V0M-12 0h14" fill="none" stroke={c.navy} strokeWidth="3" strokeLinecap="round" />
      <path d="M-4-21h16V-2h5" fill="none" stroke={c.deep} strokeWidth="7" strokeLinejoin="round" />
      <path d="M-9-41q0-6 6-6h3q6 0 6 6v23H-9z" fill={top} />
      <path d="M2-41 9-30l11-1" fill="none" stroke={top} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M-3-51h4v6h-4z" fill={skin} />
      <circle cx="0" cy="-55" r="6.500" fill={skin} />
      <path d="M-7-53q-1-10 7-10 6 0 7 5-6 2-9 1-1 5-5 4z" fill={hair} />
    </g>
  );
}

/** KI-agenten: en liten robot som rekker frem et dokument. */
function Agent({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M-13-6h26q4 0 4 6h-34q0-6 4-6z" fill={c.navy} />
      <path d="M-15-34q0-4 4-4h22q4 0 4 4v24q0 4-4 4h-22q-4 0-4-4z" fill={c.blue} />
      <path d="M5-38h6q4 0 4 4v24q0 4-4 4H5z" fill={c.deep} />
      <path d="M-7-28H5M-7-22h8" stroke={c.sky} strokeWidth="2.500" strokeLinecap="round" />
      <path d="M-3-42h6v5h-6z" fill={c.navy} />
      <path d="M-14-58q0-5 5-5H9q5 0 5 5v11q0 5-5 5H-9q-5 0-5-5z" fill={c.navy} />
      <circle cx="-5.500" cy="-52.500" r="2.800" fill={c.white} />
      <circle cx="5.500" cy="-52.500" r="2.800" fill={c.white} />
      <path d="M-1-69h2v7h-2z" fill={c.navy} />
      <circle cx="0" cy="-70" r="3" fill={c.red} />
      <path d="M-13-29-25-25" stroke={c.blue} strokeWidth="5" strokeLinecap="round" />
      <path d="M-41-40h15v19h-15z" fill={c.white} stroke={c.navy} strokeWidth="1.500" />
      <path d="M-38-35h9M-38-31h9M-38-27h5" stroke={c.blue} strokeWidth="1.500" />
    </g>
  );
}

function Spruce({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-3-14h6V0h-6z" fill={c.woodDark} />
      <path d="M0-100Q8-76 20-62q-5 2-9 1 7 16 19 25-6 3-12 1 7 12 17 19-17 8-35 8t-35-8q10-7 17-19-6 2-12-1 12-9 19-25-4 1-9-1Q-8-76 0-100z" fill={c.leaf} />
      <path d="M0-100Q8-76 20-62q-5 2-9 1 7 16 19 25-6 3-12 1 7 12 17 19-17 8-35 8 9-46 0-92z" fill={c.leafDark} />
    </g>
  );
}

function Cloud({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <path
      transform={`translate(${x} ${y}) scale(${s})`}
      d="M0 0h112a15 15 0 0 0 0-30q-4 0-7 1a24 24 0 0 0-40-17 32 32 0 0 0-52 20A13 13 0 0 0 0 0z"
      fill={c.white}
    />
  );
}

export function HouseSymbol() {
  return (
    <svg width="0" height="0" className="absolute" aria-hidden="true" focusable="false">
      <defs>
        <g id="hus">
          {/* Fjell, tegnet bredt nok til å fylle hele skjermen */}
          <path d="M-1500 500v-90l170-70 120 40 210-130 150 90 130-50 190 110 160-70 130 60 150-120 170 110 130-60 200 90 190-130 210 120 160-60 230 100 200-80V500z" fill="#a9d1ec" />
          <path d="M-1500 500v-40l240-50 220 40 260-60 240 60 230-40 270 50 250-70 240 60 280-60 260 60 260-40V500z" fill="#86b9dd" />
          <Cloud x={36} y={96} s={0.8} />
          <Cloud x={612} y={92} s={1} />

          {/* Terreng */}
          <path d="M-3000 500h6500v900h-6500z" fill={c.navy} />

          <Spruce x={62} y={500} s={0.95} />
          <Spruce x={112} y={500} s={0.62} />
          <Spruce x={700} y={500} s={1.1} />
          <Spruce x={652} y={500} s={0.7} />

          {/* Grunnmur */}
          <path d="M176 500h408v28H176z" fill={c.white} />
          <path d="M176 516h408v12H176z" fill={c.stone} />
          <path d="M200 528h36v44h-36zM306 528h36v44h-36zM418 528h36v44h-36zM524 528h36v44h-36z" fill={c.white} />
          <path d="M222 528h14v44h-14zM328 528h14v44h-14zM440 528h14v44h-14zM546 528h14v44h-14z" fill={c.stone} />
          <path d="M188 572h60v14h-60zM294 572h60v14h-60zM406 572h60v14h-60zM512 572h60v14h-60z" fill={c.blue} />

          {/* Bygningskropp */}
          <path d="M190 240h380v260H190z" fill={c.red} />
          <path d="M560 240h10v260h-10z" fill={c.redDark} />
          <path d="M200 250h360v120H200z" fill={c.room} />
          <path d="M200 380h360v120H200z" fill={c.room} />
          <path d="M200 250h360v8H200zM200 380h360v8H200z" fill={c.roomShade} />

          {/* Loft og tak */}
          <path d="M380 106 577 242H183z" fill={c.room} />
          <path d="M380 92 610 251l-9 13L380 112 159 264l-9-13z" fill={c.navy} />
          <path d="M380 92 610 251l-9 13L380 112z" fill={c.deep} />
          <path d="M190 240h380v10H190z" fill={c.red} />
          <path d="M478 166V90h26v94z" fill={c.redDark} />
          <path d="M474 84h34v8h-34z" fill={c.navy} />

          {/* Loft: overvåking */}
          <path d="M392 168h70v38h-70z" fill={c.navy} />
          <path d="M397 173h60v28h-60z" fill={c.blue} />
          <path d="m401 193 9-7 8 4 10-11 9 8 8-4 8 5" fill="none" stroke={c.white} strokeWidth="2.500" strokeLinejoin="round" strokeLinecap="round" />
          <circle cx="428" cy="179" r="3.500" fill={c.red} />
          <path d="M424 206h6v6h-6z" fill={c.navy} />
          <path d="M376 212h96v5h-96zM384 217h4v23h-4zM460 217h4v23h-4z" fill={c.woodDark} />
          <Sitting x={354} y={240} top={c.blue} skin="#9a6442" hair="#1d1310" />
          <path d="M296 240v-26h30v26z" fill={c.wood} />
          <path d="M296 226h30v3h-30zM309 219h4v3h-4zM309 233h4v3h-4z" fill={c.woodDark} />

          {/* Andre etasje: møterom */}
          <path d="M222 272h92v52h-92z" fill={c.navy} />
          <path d="M226 276h84v44h-84z" fill={c.white} />
          <path d="M234 284h26v12h-26zM234 300h26v12h-26z" fill={c.sky} />
          <path d="M268 284h34v28h-34z" fill={c.blue} />
          <path d="M277 299v-3a8 8 0 0 1 16 0v3h2v9h-20v-9zm4 0h8v-3a4 4 0 0 0-8 0z" fill={c.white} />
          <Standing x={338} y={370} top={c.red} arm={-1} />
          <path d="M224 344h84v5h-84zM262 349h7v21h-7zM250 367h31v3h-31z" fill={c.woodDark} />
          <Sitting x={212} y={370} top={c.white} skin="#f3cda9" hair="#c98b3a" />
          <path d="M240 334h16l3 10h-22z" fill={c.stone} />

          {/* Skillevegg og rom med KI-agent */}
          <path d="M376 250h8v120h-8z" fill={c.red} />
          <path d="M404 272h54v46h-54z" fill={c.sky} />
          <path d="M404 306l16-14 12 9 14-13 12 10v20h-54z" fill="#86b9dd" />
          <path d="M404 272h54v46h-54zM431 272v46" fill="none" stroke={c.white} strokeWidth="4" />
          <path d="M478 270h64v4h-64zM478 296h64v4h-64z" fill={c.woodDark} />
          <path d="M482 280h7v16h-7zM498 278h8v18h-8zM526 282h7v14h-7z" fill={c.blue} />
          <path d="M490 277h7v19h-7zM516 279h8v17h-8z" fill={c.red} />
          <path d="M507 281h7v15h-7z" fill={c.navy} />
          <g transform="translate(-123 0)">
            <path d="M516 352h22l-3 18h-16z" fill={c.red} />
            <path d="M527 353q-16-10-14-28 12 6 13 20 0-20 12-30 7 18-8 34 4-10 15-12 0 14-18 16z" fill={c.leaf} />
          </g>
          <Standing x={440} y={370} top={c.white} skin="#9a6442" hair="#1d1310" />
          <Agent x={508} y={370} />

          {/* Første etasje: inngang */}
          <path d="M216 404h56v96h-56z" fill={c.navy} />
          <path d="M221 409h46v91h-46z" fill={c.blue} />
          <path d="M228 417h32v34h-32z" fill={c.sky} />
          <path d="M256 462h5v14h-5z" fill={c.white} />
          <path d="M282 444h15v22h-15z" fill={c.navy} />
          <path d="M285 447h9v6h-9z" fill={c.sky} />
          <circle cx="289.500" cy="460" r="2.500" fill={c.white} />
          <Standing x={322} y={500} top={c.navy} legs={c.blue} skin="#9a6442" hair="#1d1310" arm={-1} />

          {/* Første etasje: enheter */}
          <path d="M352 380h8v120h-8z" fill={c.red} />
          <path d="M372 400h172v4H372z" fill={c.woodDark} />
          <path d="M452 384h2v22h-2z" fill={c.navy} />
          <path d="M438 416q0-11 15-11t15 11z" fill={c.red} />
          <path d="M404 462h132v5H404zM414 467h5v33h-5zM522 467h5v33h-5z" fill={c.woodDark} />
          <Sitting x={386} y={500} top={c.red} skin="#f3cda9" hair="#6b3b1c" />
          <path d="m428 442 24-1-6 21h-24z" fill={c.navy} />
          <path d="M410 459h32v3h-32z" fill={c.stone} />
          <path d="M462 430h48v27h-48z" fill={c.navy} />
          <path d="M466 434h40v19h-40z" fill={c.blue} />
          <path d="m479 443 5 5 9-10" fill="none" stroke={c.white} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M483 457h6v5h-6z" fill={c.navy} />
          <path d="M516 444h11v18h-11z" fill={c.navy} />
          <path d="M518 447h7v11h-7z" fill={c.sky} />
        </g>
      </defs>
    </svg>
  );
}

export function HouseView({
  viewBox,
  className
}: {
  viewBox: string;
  className?: string;
}) {
  return (
    <svg
      viewBox={viewBox}
      className={className}
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
      focusable="false"
    >
      <use href="#hus" />
    </svg>
  );
}
