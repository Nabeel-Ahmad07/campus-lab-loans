import type { ReactNode } from "react";

// Flat drawings on a 96 x 96 grid. The body uses currentColor and the details use --cut,
// so setting --cut to currentColor turns any tool into its bare outline shape.
const cut = { fill: "var(--cut)" };
const line = { fill: "none", stroke: "var(--cut)", strokeWidth: 3, strokeLinecap: "round", strokeLinejoin: "round" } as const;
const wire = { fill: "none", stroke: "currentColor", strokeWidth: 5, strokeLinecap: "round", strokeLinejoin: "round" } as const;

const ART: Record<string, ReactNode> = {
  oscilloscope: (
    <>
      <rect x="6" y="20" width="84" height="54" rx="5" />
      <path d="M16 74h12v7H16zM68 74h12v7H68zM28 20v-7h40v7h-6v-2H34v2z" />
      <rect x="13" y="27" width="46" height="34" rx="2" {...cut} />
      <path d="M17 45c4-14 8-14 12 0s8 14 12 0 8-14 13 0" {...line} stroke="currentColor" />
      <circle cx="70" cy="34" r="5" {...cut} /><circle cx="82" cy="34" r="3" {...cut} />
      <circle cx="70" cy="49" r="5" {...cut} /><circle cx="82" cy="49" r="3" {...cut} />
      <path d="M15 67h6M27 67h6M39 67h6M66 63h18" {...line} />
    </>
  ),
  multimeter: (
    <>
      <rect x="24" y="8" width="42" height="72" rx="7" />
      <rect x="31" y="15" width="28" height="17" rx="2" {...cut} />
      <circle cx="45" cy="50" r="11" {...cut} /><path d="M45 50l5-7" {...line} stroke="currentColor" />
      <circle cx="35" cy="71" r="3" {...cut} /><circle cx="45" cy="71" r="3" {...cut} /><circle cx="55" cy="71" r="3" {...cut} />
      <path d="M35 80v4c0 8-22 6-22-6V48M55 80v4c0 8 27 6 27-6V48" {...wire} strokeWidth="3.500" />
      <path d="M10 30h6v20h-6zM79 30h6v20h-6zM12 20h2v10h-2zM81 20h2v10h-2z" />
    </>
  ),
  soldering: (
    <>
      <path d="M12 60h38v24H12z" /><rect x="18" y="66" width="16" height="9" rx="1" {...cut} /><circle cx="42" cy="71" r="4" {...cut} />
      <path d="M50 78c22 6 34-6 32-24" {...wire} strokeWidth="4" />
      <path d="M86 56 72 60 50 33l8-7z" /><path d="m50 33 8-7-9-11-8 7z" opacity=".75" /><path d="m41 22 8-7L34 6z" />
      <path d="m62 38 8-6M66 44l8-6" {...line} />
    </>
  ),
  arduino: (
    <>
      <path d="M12 20h66l8 8v44l-6 6H12z" />
      <rect x="4" y="27" width="18" height="16" rx="1" /><rect x="6" y="29" width="14" height="12" {...cut} />
      <rect x="6" y="58" width="16" height="12" rx="1" /><rect x="8" y="60" width="12" height="8" {...cut} />
      <rect x="44" y="52" width="32" height="10" rx="1" {...cut} />
      <path d="M34 26h42M34 72h42" {...line} strokeDasharray="1 6" strokeWidth="4" />
      <circle cx="52" cy="39" r="6" {...line} /><circle cx="66" cy="39" r="6" {...line} />
    </>
  ),
  raspberry: (
    <>
      <rect x="8" y="20" width="76" height="56" rx="6" />
      <path d="M78 26h12v12H78zM78 42h12v12H78zM78 58h12v12H78z" />
      <path d="M81 29h6v6h-6zM81 45h6v6h-6zM81 61h6v6h-6z" {...cut} />
      <path d="M17 27h46M17 33h46" {...line} strokeDasharray="1 5" strokeWidth="3.500" />
      <rect x="28" y="42" width="18" height="18" rx="1" {...cut} /><rect x="54" y="45" width="12" height="12" {...cut} />
      <circle cx="16" cy="68" r="3" {...cut} /><circle cx="70" cy="68" r="3" {...cut} />
    </>
  ),
  breadboard: (
    <>
      <rect x="22" y="6" width="52" height="84" rx="4" />
      <path d="M30 12v72M66 12v72M38 16v64M44 16v64M52 16v64M58 16v64" {...line} strokeDasharray="0.100 6" strokeWidth="3.200" />
      <path d="M48 10v76" {...line} strokeWidth="1.500" />
    </>
  ),
  keyboard: (
    <>
      <rect x="4" y="30" width="88" height="38" rx="5" />
      <path d="M12 39h73M14 48h70M12 57h8M76 57h9" {...line} strokeWidth="5" strokeDasharray="4 7" strokeLinecap="butt" />
      <rect x="27" y="54.500" width="42" height="5.500" {...cut} />
    </>
  ),
  mouse: (
    <>
      <path d="M48 26c0-10 14-6 14-18" {...wire} strokeWidth="4" />
      <rect x="27" y="24" width="42" height="64" rx="21" />
      <path d="M28 50h40M48 25v25" {...line} strokeWidth="2.500" /><rect x="44.500" y="32" width="7" height="13" rx="3.500" {...cut} />
    </>
  ),
  laptop: (
    <>
      <rect x="16" y="18" width="64" height="46" rx="4" /><rect x="21" y="23" width="54" height="36" rx="1" {...cut} />
      <path d="M6 67h84l-4 9H10z" /><path d="M40 67h16v3H40z" {...cut} />
      <path d="m36 35-7 6 7 6M46 48h12" {...line} stroke="currentColor" />
    </>
  ),
  headset: (
    <>
      <path d="M16 42C16 14 80 14 80 42" {...wire} strokeWidth="7" />
      <path d="M12 38h72a6 6 0 0 1 6 6v22a9 9 0 0 1-9 9H64c-7 0-8-11-16-11s-9 11-16 11H15a9 9 0 0 1-9-9V44a6 6 0 0 1 6-6z" />
      <circle cx="26" cy="54" r="7" {...line} /><circle cx="70" cy="54" r="7" {...line} />
    </>
  ),
  camera: (
    <>
      <path d="M10 28h20l6-11h24l6 11h20a4 4 0 0 1 4 4v42a4 4 0 0 1-4 4H10a4 4 0 0 1-4-4V32a4 4 0 0 1 4-4z" />
      <circle cx="48" cy="52" r="18" {...cut} /><circle cx="48" cy="52" r="12" /><circle cx="44" cy="47" r="3.500" {...cut} />
      <rect x="73" y="35" width="10" height="6" rx="1" {...cut} /><rect x="14" y="21" width="11" height="8" rx="2" />
    </>
  ),
  tripod: (
    <>
      <rect x="32" y="8" width="32" height="9" rx="2" /><path d="M43 17h10v22H43z" />
      <path d="M46 36 20 88M50 36l26 52M48 36v48" {...wire} strokeWidth="6" />
      <path d="M53 24h22" {...wire} strokeWidth="4" /><path d="M36 58h24" {...wire} strokeWidth="3" />
      <circle cx="48" cy="33" r="3" {...cut} />
    </>
  ),
  projector: (
    <>
      <rect x="6" y="30" width="84" height="38" rx="7" /><path d="M16 68h10v8H16zM70 68h10v8H70z" />
      <circle cx="66" cy="49" r="14" {...cut} /><circle cx="66" cy="49" r="8" />
      <path d="M15 41h22M15 49h22M15 57h22" {...line} /><path d="M20 25h16v5H20z" />
    </>
  ),
  microphone: (
    <>
      <rect x="33" y="6" width="30" height="50" rx="15" />
      <path d="M36 18h24M36 26h24M36 34h24" {...line} strokeWidth="2.500" />
      <path d="M23 38c0 34 50 34 50 0" {...wire} /><path d="M45 62h6v18h-6zM26 80h44a4 4 0 0 1 4 4v4H22v-4a4 4 0 0 1 4-4z" />
    </>
  ),
  router: (
    <>
      <path d="M20 54V14M48 54V10M76 54V14" {...wire} strokeWidth="6" />
      <rect x="6" y="50" width="84" height="26" rx="6" /><path d="M16 76h12v5H16zM68 76h12v5H68z" />
      <circle cx="18" cy="63" r="3" {...cut} /><circle cx="29" cy="63" r="3" {...cut} /><circle cx="40" cy="63" r="3" {...cut} />
      <path d="M56 63h25" {...line} />
    </>
  ),
  tester: (
    <>
      <rect x="10" y="12" width="34" height="62" rx="5" /><rect x="58" y="36" width="28" height="38" rx="5" />
      <path d="M27 74c0 20 45 20 45 0" {...wire} strokeWidth="4" />
      <path d="M19 22v32" {...line} strokeWidth="5" strokeDasharray="0.100 8" /><path d="M66 45v20" {...line} strokeWidth="5" strokeDasharray="0.100 6.500" />
      <rect x="27" y="20" width="11" height="14" rx="1" {...cut} /><circle cx="32.500" cy="50" r="5" {...cut} />
    </>
  ),
  printer: (
    <>
      <path d="M10 8h76v80H10zM20 18v50h56V18z" fillRule="evenodd" />
      <path d="M20 30h56v5H20z" /><path d="M40 26h16v15l-8 8-8-8z" /><path d="M34 68V56h8v-5h12v5h8v12z" opacity=".7" />
      <rect x="18" y="75" width="18" height="6" {...cut} /><circle cx="72" cy="78" r="4" {...cut} />
    </>
  ),
  analyser: (
    <>
      <rect x="22" y="10" width="52" height="38" rx="5" />
      <path d="M29 25h6v-6h7v6h6v-6h7v6h11M29 39h12v-6h13v6h12" {...line} strokeWidth="2.500" />
      <path d="M28 48v18c0 6-12 4-12 12M38 48v30M48 48v24M58 48v30M68 48v18c0 6 12 4 12 12" {...wire} strokeWidth="3.500" />
      <path d="M13 76h6v12h-6zM35 76h6v12h-6zM45 72h6v12h-6zM55 76h6v12h-6zM77 76h6v12h-6z" />
    </>
  ),
  box: (
    <>
      <path d="M10 30 48 12l38 18v40L48 88 10 70z" /><path d="m12 31 36 17 36-17M48 48v37" {...line} />
    </>
  ),
};

/** `silhouette` drops the details and leaves only the shape, like the outline painted on a tool board. */
export function ToolArt({ kind, silhouette, className = "" }: { kind: string; silhouette?: boolean; className?: string }) {
  return (
    <svg
      viewBox="0 0 96 96"
      fill="currentColor"
      aria-hidden="true"
      className={className}
      style={silhouette ? ({ "--cut": "currentColor" } as React.CSSProperties) : undefined}
    >
      {ART[kind] ?? ART.box}
    </svg>
  );
}
