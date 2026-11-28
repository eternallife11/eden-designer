import { useI18n } from "@/i18n";

/** Three different places work can live. No offline claim: the app needs its server. */
export function StorageExplainer({ className = "" }) {
  const { t } = useI18n();
  const cards = [["server", "🗄️"], ["device", "📝"], ["file", "💾"]];
  return (
    <section className={`parchment-card rounded-2xl p-5 text-sm ${className}`} data-testid="storage-explainer" aria-labelledby="storage-explainer-title">
      <h2 id="storage-explainer-title" className="serif text-xl text-[color:var(--forest-dark)]">{t("explain.title")}</h2>
      <div className="mt-3 grid sm:grid-cols-3 gap-3">
        {cards.map(([k, icon]) => (
          <div key={k} className="rounded-xl bg-white/60 p-3">
            <div className="font-semibold"><span aria-hidden="true">{icon} </span>{t(`explain.${k}.title`)}</div>
            <p className="mt-1 text-[color:var(--ink-soft)]">{t(`explain.${k}.body`)}</p>
          </div>
        ))}
      </div>
      <p className="mt-3 text-[color:var(--ink-soft)]">{t("explain.offline")}</p>
    </section>
  );
}
