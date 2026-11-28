import { installStrings } from "./core";
import storage from "./areas/storage";
import contourRow from "./areas/contourRow";
import cautions from "./areas/cautions";
import pilotUi from "./areas/pilotUi";
import mentor from "./areas/mentor";
import summary from "./areas/summary";
import map from "./areas/map";

// Every area file contributes {en, pt, "pt-BR", "pt-PT"} maps; add new areas here.
export const ALL_AREAS = [storage, contourRow, cautions, pilotUi, mentor, summary, map];

// Importing this module installs the tables, so rule modules and tests can translate outside React.
installStrings(ALL_AREAS);
