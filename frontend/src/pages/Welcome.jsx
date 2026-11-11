import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Nav } from "@/components/Nav";
import { createProject } from "@/lib/api";
import { PORTUGAL_DEMO } from "@/data/portugalDemo";
import { LINKS } from "@/data/links";
import { toast } from "sonner";

const COPY = {
  en: { language: "Language", title: "Why regeneration?", intro: "Every place has a story, and everyone caring for it has practical choices to make. Let’s begin with curiosity:", questions: ["What could this place nourish?", "What relationships already support life here?", "What is the next practical step?"], observe: "Notice one living thing, patch of cover or useful relationship already here. Record it when you are ready, or go straight to your design.", demo: "Start with a demo", start: "Design my land", resume: "Continue my project", guide: "Awakening Regeneration guide", library: "Living Library", note: "This welcome is available in English and European Portuguese. The rest of the designer is in English.", error: "Could not create a project. Please try again." },
  "pt-PT": { language: "Idioma", title: "Porquê regenerar?", intro: "Cada lugar tem uma história, e quem cuida dele tem escolhas práticas a fazer. Comecemos com curiosidade:", questions: ["O que poderá este lugar nutrir?", "Que relações já sustentam a vida aqui?", "Qual é o próximo passo prático?"], observe: "Repare num ser vivo, numa zona de solo coberto ou numa relação útil que já exista aqui. Registe-o quando quiser ou avance diretamente para o seu projeto.", demo: "Começar com uma demonstração", start: "Projetar o meu terreno", resume: "Continuar o meu projeto", guide: "Guia Awakening Regeneration", library: "Biblioteca viva", note: "Esta introdução está disponível em inglês e português europeu. O restante designer está em inglês.", error: "Não foi possível criar o projeto. Tente novamente." },
};
function readLanguage() { try { return localStorage.getItem("eden.welcome.language") === "pt-PT" ? "pt-PT" : "en"; } catch { return "en"; } }
export default function Welcome() {
  const [language, setLanguage] = useState(readLanguage);
  const [busy, setBusy] = useState(false);
  const nav = useNavigate();
  const t = COPY[language] || COPY.en;
  function choose(e) { const value = e.target.value; setLanguage(value); try { localStorage.setItem("eden.welcome.language", value); } catch {} }
  async function begin(demo) {
    setBusy(true);
    try {
      const p = await createProject(demo ? { name: PORTUGAL_DEMO.name, pathway: "guided", state: PORTUGAL_DEMO } : { name: "Untitled Land", pathway: "guided", state: {} });
      nav(`/project/${p.id}/${demo ? "workspace" : "intake"}`);
    } catch { toast.error(t.error); setBusy(false); }
  }
  return <div className="min-h-screen botanical-page-wash"><Nav /><main className="max-w-3xl mx-auto px-5 py-10" lang={language}>
    <div className="parchment-card rounded-3xl p-5 sm:p-8">
      <label className="block text-sm font-medium" htmlFor="welcome-language">{t.language}</label>
      <select id="welcome-language" value={language} onChange={choose} className="mt-2 rounded-xl border border-[color:var(--stone-dark)] bg-white p-3"><option value="en">English</option><option value="pt-PT">Português europeu</option></select>
      <h1 className="serif text-4xl mt-6 text-[color:var(--forest-dark)]">{t.title}</h1>
      <p className="mt-4">{t.intro}</p><ol className="list-decimal pl-6 mt-4 space-y-2">{t.questions.map(q => <li key={q}>{q}</li>)}</ol>
      <p className="mt-5">{t.observe}</p>
      <div className="flex flex-wrap gap-3 mt-6"><button disabled={busy} onClick={() => begin(true)} className="eden-btn-primary rounded-full px-5 py-3">{t.demo}</button><button disabled={busy} onClick={() => begin(false)} className="eden-btn-ghost rounded-full px-5 py-3">{t.start}</button><Link to="/projects" className="eden-btn-ghost rounded-full px-5 py-3">{t.resume}</Link></div>
      <p className="text-sm mt-6">{t.note}</p><div className="flex flex-wrap gap-4 text-sm mt-4"><a className="underline" href="https://awakeningeden.org/Awakening-Regeneration" target="_blank" rel="noreferrer">{t.guide} ↗</a><a className="underline" href={LINKS.livingLibrary} target="_blank" rel="noreferrer">{t.library} ↗</a></div>
    </div>
  </main></div>;
}
