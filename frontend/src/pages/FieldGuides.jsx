import { Link, useParams } from "react-router-dom";
import { Nav } from "@/components/Nav";
import { FieldGuide } from "@/components/FieldGuide";
import { FIELD_GUIDES, GUIDE_MAP } from "@/data/fieldGuides";
import { useI18n } from "@/i18n";

// /guides lists the field guides; /guides/:id shows one in full. No project needed.
export default function FieldGuides() {
  const { id } = useParams();
  const { t } = useI18n();
  const one = id && GUIDE_MAP[id];
  return <div className="min-h-screen botanical-page-wash"><Nav />
    <main className="max-w-3xl mx-auto px-4 sm:px-5 py-8" data-testid="field-guides">
      {one ? <>
        <Link to="/guides" className="underline text-sm min-h-[44px] inline-flex items-center print:hidden">← {t("fg.all")}</Link>
        <div className="mt-2 botanical-card rounded-3xl p-5"><FieldGuide id={id} headingLevel={1} /></div>
        <p className="mt-4 text-xs text-[color:var(--ink-soft)]">{t("fg.intro")}</p>
      </> : <>
        <h1 className="serif text-4xl text-[color:var(--forest-dark)]">{t("fg.h")}</h1>
        <p className="mt-2 text-[color:var(--ink-soft)]">{t("fg.intro")}</p>
        <ul className="mt-6 grid gap-4">{FIELD_GUIDES.map(g => <li key={g.id}>
          <Link to={`/guides/${g.id}`} className="block botanical-card rounded-3xl p-5 hover:border-[color:var(--forest)] border border-transparent" data-testid={`fg-card-${g.id}`}>
            <span className="serif text-2xl text-[color:var(--forest-dark)]"><span aria-hidden="true">{g.icon} </span>{t(`fg.${g.id}.title`)}</span>
            <span className="block text-xs text-[color:var(--ink-soft)] mt-1">{t(`fg.${g.id}.when`)}</span>
            <span className="block text-sm mt-2">{t(`fg.${g.id}.summary`)}</span>
          </Link></li>)}</ul>
        <p className="mt-6 text-sm"><Link to="/projects" className="underline">{t("fg.ask")}</Link></p>
      </>}
    </main>
  </div>;
}
