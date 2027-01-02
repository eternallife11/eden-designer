import de from "./locales/de.json";
import es from "./locales/es.json";
import studioLanguages from "./areas/studioLanguages";
import planner from "./areas/planner";
import { installStrings } from "./core";
import storage from "./areas/storage";
import contourRow from "./areas/contourRow";
import cautions from "./areas/cautions";
import pilotUi from "./areas/pilotUi";
import mentor from "./areas/mentor";
import summary from "./areas/summary";
import map from "./areas/map";
import about from "./areas/about";
import onboarding from "./areas/onboarding";
import intake from "./areas/intake";
import studio from "./areas/studio";
import place from "./areas/place";
import rowPlan from "./areas/rowPlan";
import companionRules from "./areas/companionRules";
import guides from "./areas/guides";
import beta from "./areas/beta";
import quickStart from "./areas/quickStart";

// Every area file contributes {en, pt, "pt-BR", "pt-PT"} maps; add new areas here.
export const ALL_AREAS = [storage, contourRow, cautions, pilotUi, mentor, summary, map, about, planner, onboarding, intake, studio, place, rowPlan, companionRules, guides, beta, quickStart,{en:{},pt:{},"pt-PT":{},"pt-BR":{},de,es},studioLanguages];

// Importing this module installs the tables, so rule modules and tests can translate outside React.
installStrings(ALL_AREAS);
