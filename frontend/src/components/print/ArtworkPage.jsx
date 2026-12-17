import { LocalText } from "@/i18n/LocalText";
import { EDEN500_DEFAULT_ART } from "@/data/syntropicEdenDemo";

const ART = [
  { key: "visionCaption", src: `${process.env.PUBLIC_URL}/art/print/fionas-oasis-finished-concept.webp`, alt: "Painted design-style reference" },
  { key: "layersCaption", src: `${process.env.PUBLIC_URL}/art/print/06-mediterranean-food-forest-layers.webp`, alt: "Mediterranean food forest layers board" },
];

// Final print page: painted artwork kept apart from the editable plan.
export function ArtworkPage({ art }) {
  const a = art || EDEN500_DEFAULT_ART;
  return (
    <section className="print-page-break mt-8 print:mt-0" data-testid="print-artwork-page">
      <h2 className="serif text-2xl text-[color:var(--forest-dark)] border-b border-[color:var(--stone-dark)] pb-1"><LocalText id="ui.c7efa13dd396"/></h2>
      <p className="mt-2 text-xs font-semibold" style={{ color: "#7a3620" }} data-testid="print-artwork-label"><LocalText id="ui.83c7b4a83286"/></p>
      <div className="mt-3 space-y-4">
        {ART.map(it => (
          <figure key={it.key} className="m-0 print-avoid-break">
            <img src={it.src} alt={it.alt} className="block mx-auto w-full h-auto print-art-img rounded-lg border border-[color:var(--stone-dark)]" />
            <figcaption className="text-[11px] text-[color:var(--ink-soft)] mt-1">{a[it.key]}</figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
