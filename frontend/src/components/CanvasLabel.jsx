import { useMemo } from "react";
import { fitCanvasLabel } from "@/lib/canvasLabels";

let context;
export function CanvasLabel({ x, y, width, height, text, fontSize = 12, reference = "", color = "#24462D" }) {
  const lines = useMemo(() => {
    context ||= document.createElement("canvas").getContext("2d");
    context.font = `${fontSize}px system-ui`;
    return fitCanvasLabel(text, width, Math.min(2, Math.floor(height / (fontSize * 1.25))),
      value => context.measureText(value).width, String(reference));
  }, [text, width, height, fontSize, reference]);
  return (
    <svg x={x} y={y} width={Math.max(0, width)} height={Math.max(0, height)} overflow="hidden" pointerEvents="none" aria-hidden="true">
      <text fontSize={fontSize} fontFamily="system-ui" fill={color} stroke="#FBF7EC" strokeWidth="2" paintOrder="stroke">
        {lines.map((line, i) => <tspan key={i} x="0" y={fontSize + i * fontSize * 1.25}>{line}</tspan>)}
      </text>
    </svg>
  );
}
