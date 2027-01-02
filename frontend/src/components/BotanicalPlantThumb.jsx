import { TreeSymbol, ShrubSymbol, HerbSymbol, ClimberSymbol } from "@/components/Botanical";

function GroundGlyph() {
  return (
    <g>
      <path d="M18 61 C 36 48, 70 52, 95 40 C 111 33, 130 34, 143 40" fill="none" stroke="#6B8F5A" strokeWidth="5" strokeLinecap="round" opacity="0.45" />
      <path d="M25 57 q8 -17 16 0 M52 54 q8 -18 16 0 M82 49 q8 -17 16 0 M110 44 q8 -16 16 0" fill="none" stroke="#3E6B44" strokeWidth="2" strokeLinecap="round" />
    </g>
  );
}

export function BotanicalPlantThumb({ plant, className = "" }) {
  if (!plant) return null;
  const kind = plant.symbol || "shrub";
  return (
    <div className={`botanical-thumb ${className}`} aria-hidden="true">
      <svg viewBox="0 0 160 92" className="w-full h-full">
        <defs>
          <radialGradient id={`wash-${plant.id}`} cx="50%" cy="42%" r="70%">
            <stop offset="0" stopColor="#FBF7EC" />
            <stop offset="0.7" stopColor="#F1E8D1" />
            <stop offset="1" stopColor="#E7DEC8" />
          </radialGradient>
          <filter id={`paper-${plant.id}`} x="-10%" y="-10%" width="120%" height="120%">
            <feTurbulence baseFrequency="0.7" numOctaves="2" seed="7" result="noise" />
            <feColorMatrix in="noise" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 .045 0" />
            <feBlend in="SourceGraphic" mode="multiply" />
          </filter>
        </defs>
        <rect x="1" y="1" width="158" height="90" rx="18" fill={`url(#wash-${plant.id})`} />
        <path d="M12 71 C 42 62, 71 72, 101 62 C 122 55, 142 58, 151 62" fill="none" stroke="#C9B78F" strokeWidth="1.2" strokeDasharray="2 5" opacity="0.7" />
        <g filter={`url(#paper-${plant.id})`}>
          {kind === "tree" && <TreeSymbol cx={80} cy={48} r={22} kind={plant.treeKind || "generic"} />}
          {kind === "shrub" && <ShrubSymbol cx={80} cy={51} r={20} tone="#6F9460" />}
          {kind === "herb" && <HerbSymbol cx={80} cy={55} r={20} tone="#7A9662" />}
          {kind === "climber" && <ClimberSymbol cx={80} cy={51} r={22} />}
          {kind === "ground" && <GroundGlyph />}
        </g>
        {plant.treeKind === "almond" && (
          <g fill="#F4D5DD" stroke="#C88BA0" strokeWidth="0.5" opacity="0.95">
            <circle cx="67" cy="28" r="2.5"/><circle cx="84" cy="23" r="2.2"/><circle cx="96" cy="34" r="2.6"/><circle cx="73" cy="39" r="2"/>
          </g>
        )}
        {plant.treeKind === "strawberry" && (
          <g fill="#F7E2B3" stroke="#E5A64C" strokeWidth="0.5" opacity="0.9">
            <circle cx="69" cy="30" r="2"/><circle cx="88" cy="27" r="2"/><circle cx="98" cy="38" r="2"/>
          </g>
        )}
        {plant.treeKind === "pomegranate" && (
          <g fill="#C97455" opacity="0.9"><circle cx="70" cy="38" r="2.4"/><circle cx="95" cy="42" r="2.4"/></g>
        )}
      </svg>
    </div>
  );
}
