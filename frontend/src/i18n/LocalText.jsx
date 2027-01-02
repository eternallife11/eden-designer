import {useI18n} from "./index";
import english from "./locales/interface-en.json";
import german from "./locales/interface-de.json";
import spanish from "./locales/interface-es.json";
export function LocalText({id}){
 const {lang}=useI18n();
 return ({de:german,es:spanish}[lang]||english)[id]||english[id];
}
