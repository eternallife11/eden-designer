import { LocalText } from "@/i18n/LocalText";
import { useT } from "@/i18n";

export function BaseMapHelp() {
  const t = useT();
  return <details className="parchment-card rounded-2xl p-4 mt-5">
    <summary className="cursor-pointer font-semibold text-[color:var(--forest-dark)]">{t("baseMap.title")}</summary>
    <ol className="list-decimal pl-5 mt-3 space-y-3 text-sm text-[color:var(--ink-soft)]">
      <li>{t("baseMap.draw")}</li>
      <li><a className="underline" href="https://terracruadesign.pt/atlas" target="_blank" rel="noopener noreferrer"><LocalText id="ui.40cb4daa994c"/></a> — {t("baseMap.atlas")}</li>
      <li><a className="underline" href="https://cdd.dgterritorio.gov.pt" target="_blank" rel="noopener noreferrer"><LocalText id="ui.51c234b9ea07"/></a> — {t("baseMap.lidar")}</li>
      <li>{t("baseMap.council")}</li><li>{t("baseMap.survey")}</li>
    </ol>
    <p className="mt-3 text-sm">{t("baseMap.note")}</p>
  </details>;
}
