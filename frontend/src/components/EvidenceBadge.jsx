import { evidenceMeta } from "@/data/evidence";

export function EvidenceBadge({ value, compact = false, className = "" }) {
  const meta = evidenceMeta(value);
  return (
    <span
      className={`inline-flex items-center rounded-full border ${compact ? "px-2 py-0.5 text-[10px]" : "px-2.5 py-1 text-[11px]"} ${className}`}
      style={{ color: meta.tone, borderColor: `${meta.tone}66`, background: `${meta.tone}12` }}
      title={meta.description}
    >
      {compact ? meta.short : meta.label}
    </span>
  );
}
