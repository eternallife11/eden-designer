import { LAND_ELEMENTS } from "@/data/landElements";

function Hen() {
  return <g fill="#f5dfae" stroke="#734c3c" strokeWidth="1.3" strokeLinejoin="round">
    <path d="M-9 3q-8-8-9-2l3 7q5 7 14 4q5-2 5-10q1-4 5-3l-3-3q-5-2-8 5q-5-1-7 2Z" />
    <path d="M2-4q1-6 4-2l2 2" fill="#c27558" />
    <path d="M-9 6q4 4 8 0m-6 7v3m4-3v3" fill="none" />
    <circle cx="5" cy="-2" r=".7" fill="#734c3c" stroke="none" />
  </g>;
}

export function LandmarkSymbol({ elementId, x, y, selected, scale = 1 }) {
  const symbol = LAND_ELEMENTS[elementId]?.symbol;
  if (!symbol) return null;
  const outline = selected ? "#bd654a" : "#65533b";
  const water = symbol === "well" || symbol === "borehole";
  return <g transform={`translate(${x} ${y}) scale(${scale})`} stroke={outline} strokeWidth="1.8" strokeLinejoin="round">
    {water ? <>
      <circle r="17" fill="#e4eee3" />
      {symbol === "well"
        ? <><circle r="11" fill="#87aaa4" /><path d="M-7 1q3-3 7 0t7 0M-12-11l4 3m18 17 3 4" fill="none" /></>
        : <><rect x="-6" y="-6" width="12" height="12" rx="2" fill="#87aaa4" /><path d="M0-13v4m0 18v4m-13-13h4m18 0h4" fill="none" /></>}
    </> : <>
      <rect x="-27" y="-17" width="54" height="34" rx="4" fill="#eadaba" strokeDasharray={symbol === "tractor" ? undefined : "3 2"} />
      <path d="M-27-14h19v22h-19z" fill="#ad805b" />
      <path d="M-25-7h15m-15 7h15" fill="none" opacity=".55" />
      {symbol === "raised_coop" && <path d="M-21 8h8l4 12h-15Zm-1 4h10m-11 4h12" fill="#cab48a" />}
      {symbol === "tractor" && <g fill="#65533b"><circle cx="-19" cy="17" r="3.5" /><circle cx="19" cy="17" r="3.5" /></g>}
      <g transform="translate(11 -2) scale(.8)"><Hen /></g>
    </>}
  </g>;
}
