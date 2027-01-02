import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { readPlace } from "@/lib/place";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useI18n } from "@/i18n";
import { useTips } from "./TipsContext";

const CHOICES = [
  { id: "food_forest", icon: "🌳" },
  { id: "water", icon: "💧" },
  { id: "general", icon: "🌱" },
];

/** First visit only: what Eden Designer does, and which guidance the person wants. Never shown again once answered. */
export function WelcomeGuide() {
  const { t } = useI18n();
  const tips = useTips();
  const [noTips, setNoTips] = useState(false);
  const nav = useNavigate();
  const { pathname } = useLocation();
  const open = !tips.welcomed && !tips.off;
  // After the first choice, ask where the land is (docs/38), unless a place is already kept or the person opened a project link.
  const choose = (track) => {
    if (noTips) tips.turnOff(); else tips.setTrack(track);
    if (!readPlace() && (pathname === "/" || pathname === "/welcome")) nav("/place");
  };
  return (
    <Dialog open={open} onOpenChange={(o) => { if (!o) tips.markWelcomed(); }}>
      <DialogContent data-testid="welcome-guide" className="max-w-lg max-h-[92vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="serif text-2xl text-[color:var(--forest-dark)]">{t("welcomeGuide.title")}</DialogTitle>
          <DialogDescription>{t("welcomeGuide.intro")}</DialogDescription>
        </DialogHeader>
        <ul className="text-sm list-disc ml-5 space-y-1">
          <li>{t("welcomeGuide.point1")}</li><li>{t("welcomeGuide.point2")}</li><li>{t("welcomeGuide.point3")}</li>
        </ul>
        <p className="text-sm font-semibold mt-2">{t("welcomeGuide.choose")}</p>
        <div className="grid gap-2">
          {CHOICES.map(c => <button key={c.id} type="button" onClick={() => choose(c.id)} data-testid={`welcome-track-${c.id}`}
            className="text-left rounded-2xl border border-[color:var(--stone-dark)] bg-white/70 p-3 min-h-[44px] hover:border-[color:var(--forest)]">
            <span className="font-semibold"><span aria-hidden="true">{c.icon} </span>{t(`track.${c.id}.title`)}</span>
            <span className="block text-xs text-[color:var(--ink-soft)] mt-0.5">{t(`track.${c.id}.desc`)}</span>
          </button>)}
        </div>
        <label className="mt-2 flex items-center gap-2 text-sm min-h-[40px]">
          <input type="checkbox" checked={noTips} onChange={e => setNoTips(e.target.checked)} data-testid="welcome-no-tips" />
          {t("welcomeGuide.noTips")}
        </label>
        <p className="text-xs text-[color:var(--ink-soft)]">{t("welcomeGuide.later")}</p>
      </DialogContent>
    </Dialog>
  );
}

/** Settings block for Help & about: switch tips on/off, change guidance, show closed tips again. */
export function TipsSettings() {
  const { t } = useI18n();
  const tips = useTips();
  return (
    <section className="parchment-card rounded-2xl p-5 text-sm" data-testid="tips-settings">
      <h2 className="serif text-xl text-[color:var(--forest-dark)]">{t("tips.settings.title")}</h2>
      <label className="mt-2 flex items-center gap-2 min-h-[44px]">
        <input type="checkbox" checked={tips.enabled} onChange={e => (e.target.checked ? tips.turnOn() : tips.turnOff())} data-testid="tips-enabled" />
        {t("tips.settings.show")}
      </label>
      <label className="block mt-1">{t("tips.settings.track")}
        <select value={tips.track || "general"} onChange={e => tips.setTrack(e.target.value)} data-testid="tips-track"
          className="mt-1 block w-full sm:w-auto rounded-xl border border-[color:var(--stone-dark)] bg-white/70 px-3 py-2 min-h-[44px]">
          {CHOICES.map(c => <option key={c.id} value={c.id}>{t(`track.${c.id}.title`)}</option>)}
        </select>
      </label>
      <button type="button" onClick={tips.reset} className="mt-3 eden-btn-ghost rounded-full px-4 py-2 min-h-[44px]" data-testid="tips-reset">{t("tips.settings.reset")}</button>
    </section>
  );
}
