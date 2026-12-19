import { SpeciesCalendar } from "./SpeciesCalendar";
import { useI18n } from "@/i18n";
import { seasonalCalendar } from "@/design/seasons";

/** Month-by-month implementation: planting windows of the chosen plants and the regenerative tasks. */
export function SeasonsView({ design, scenario, hemisphere, climateKnown, onPlan }) {
  const { t, lang } = useI18n();
  const months = seasonalCalendar(design, scenario, { hemisphere });
  const mName = (m) => new Intl.DateTimeFormat(lang === "en" ? "en-GB" : lang, { month: "long" }).format(new Date(2026, m - 1, 1));
  return <section data-testid="studio-seasons">
    <p className="text-xs rounded-xl bg-[#fbf1e4] p-2">{climateKnown ? t("st.seasons.note") : t("st.seasons.assumed")}</p>
    <SpeciesCalendar design={design} scenario={scenario} months={months} onPlan={onPlan}/>
    <div className="mt-2 grid sm:grid-cols-2 xl:grid-cols-3 gap-2">
      {months.map(m => <div key={m.month} className="rounded-2xl bg-white/70 border border-[color:var(--stone-dark)] p-3 text-xs" data-testid={`season-${m.month}`}>
        <strong className="text-sm capitalize">{mName(m.month)}</strong>
        {m.tasks.length > 0 && <ul className="mt-1 list-disc ml-4">{m.tasks.map(id => <li key={id}>{t(`st.task.${id}`)}</li>)}</ul>}
        {m.plant.length > 0 && <p className="mt-1"><span className="text-[color:var(--ink-soft)]">{t("st.seasons.plant")}</span> {m.plant.map(p => p.code || p.name).join(", ")}</p>}
      </div>)}
    </div>
  </section>;
}
