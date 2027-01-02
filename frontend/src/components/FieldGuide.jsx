import { Link } from "react-router-dom";
import { useI18n } from "@/i18n";
import { GUIDE_MAP, guideSections } from "@/data/fieldGuides";

const EVIDENCE_STYLE = { established: "bg-[#e8f1e3] text-[#2f5d3a]", practice: "bg-[#f3ecd9] text-[#6b5520]", local: "bg-[#fbe6df] text-[#7a3620]" };

/** One field guide: Design → What to do → How to implement → Safety, with evidence labels and sources.
 *  `compact` (inside a Companion answer) folds the sections so the answer stays short. */
export function FieldGuide({ id, compact = false, headingLevel = 2 }) {
  const { t } = useI18n();
  const g = GUIDE_MAP[id];
  if (!g) return null;
  const H = `h${headingLevel}`, H2 = `h${Math.min(headingLevel + 1, 6)}`;
  const sections = guideSections(id, t);
  const body = (s) => <>
    <span className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-semibold ${EVIDENCE_STYLE[s.evidence]}`}>{t(`fg.evidence.${s.evidence}`)}</span>
    <ul className="list-disc ml-5 mt-2 space-y-1.5">{s.items.map(x => <li key={x}>{x}</li>)}</ul>
    {s.id === "design" && g.spacing && <SpacingTable g={g} />}
  </>;
  return <article className="text-sm" data-testid={`field-guide-${id}`}>
    <H className={`serif ${compact ? "text-lg" : "text-2xl"} text-[color:var(--forest-dark)]`}><span aria-hidden="true">{g.icon} </span>{t(`fg.${id}.title`)}</H>
    <p className="text-xs text-[color:var(--ink-soft)]">{t(`fg.${id}.when`)}</p>
    {sections.map((s, i) => compact
      ? <details key={s.id} className="mt-2 rounded-xl bg-white/60 p-3" open={i === 0} data-testid={`fg-${id}-${s.id}`}>
          <summary className="cursor-pointer font-semibold min-h-[32px]">{s.title}</summary><div className="mt-1">{body(s)}</div></details>
      : <section key={s.id} className="mt-5" data-testid={`fg-${id}-${s.id}`}><H2 className="serif text-xl">{s.title}</H2><div className="mt-1">{body(s)}</div></section>)}
    {!compact && <section className="mt-5 text-xs" data-testid={`fg-${id}-sources`}><H2 className="serif text-xl">{t("fg.sources")}</H2>
      <ul className="list-disc ml-5 mt-1 space-y-1">{g.sources.map(s => <li key={s.label}><a className="underline" href={s.url} target="_blank" rel="noopener noreferrer">{s.label}</a></li>)}</ul></section>}
    {!compact && g.related?.length > 0 && <p className="mt-4 text-sm">{t("fg.related")}: {g.related.map((r, i) => <span key={r}>{i ? " · " : ""}<Link className="underline" to={`/guides/${r}`}>{t(`fg.${r}.title`)}</Link></span>)}</p>}
    {compact && <Link to={`/guides/${id}`} className="mt-3 inline-flex underline min-h-[40px] items-center" data-testid={`fg-open-${id}`}>{t("fg.open")} →</Link>}
  </article>;
}

function SpacingTable({ g }) {
  const { t } = useI18n();
  return <div className="mt-3 overflow-x-auto" data-testid="fg-spacing-table">
    <table className="text-xs border-collapse">
      <caption className="text-left font-semibold pb-1">{t("fg.roads.table.h")}</caption>
      <thead><tr className="border-b border-[color:var(--stone-dark)]"><th className="py-1 pr-4 text-left">{t("fg.roads.table.grade")}</th><th className="py-1 pr-4 text-right">{t("fg.roads.table.stable")}</th><th className="py-1 text-right">{t("fg.roads.table.erodible")}</th></tr></thead>
      <tbody>{g.spacing.rows.map(r => <tr key={r.grade} className="border-b border-[color:var(--stone-dark)]/40"><td className="py-1 pr-4">{r.grade}</td><td className="py-1 pr-4 text-right tabular-nums">{r.stable}</td><td className="py-1 text-right tabular-nums">{r.erodible}</td></tr>)}</tbody>
    </table>
    <p className="mt-1 text-[11px] text-[color:var(--ink-soft)] max-w-xl">{t("fg.roads.table.note")}</p>
  </div>;
}

export default FieldGuide;
