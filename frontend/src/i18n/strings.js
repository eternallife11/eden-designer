import { installStrings } from "./core";
import storage from "./areas/storage";

// Every area file contributes {en, pt, "pt-BR", "pt-PT"} maps; add new areas here.
export const ALL_AREAS = [storage];

// Importing this module installs the tables, so rule modules and tests can translate outside React.
installStrings(ALL_AREAS);
