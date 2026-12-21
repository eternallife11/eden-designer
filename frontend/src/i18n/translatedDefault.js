import german from "./locales/extra-de.json";
import spanish from "./locales/extra-es.json";
// Only call for authored interface defaults. User notes and project names stay verbatim.
export function translatedDefault(text,lang){return ({de:german,es:spanish}[lang]||{})[text]||text;}
