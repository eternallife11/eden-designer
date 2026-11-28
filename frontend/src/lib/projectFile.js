// Portable project files: build an export, download it, and read/validate a file before importing it.
import { enT } from "@/i18n/core";
import "@/i18n/strings"; // installs the string tables so enT works outside React

export const EXPORT_FORMAT = "eden-designer-project";
export const EXPORT_VERSION = 1;
// Compact (JSON.stringify) size. The server accepts an import up to its project cap plus a small allowance.
export const MAX_IMPORT_BYTES = 13 * 1024 * 1024;

/** Validation problem with a stable code, so the UI can show it in the user's language. */
export class ImportFileError extends Error {
  constructor(code, params = {}) {
    super(enT(`import.${code}`, params));
    this.name = "ImportFileError"; this.code = code; this.params = params;
  }
}

export function exportFileName(name = "project", date = new Date()) {
  const slug = String(name).toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 50) || "project";
  return `eden-${slug}-${date.toISOString().slice(0, 10)}.json`;
}

export function validateExport(data) {
  if (!data || typeof data !== "object") throw new ImportFileError("notEden");
  if (data.format !== EXPORT_FORMAT) throw new ImportFileError("notEden");
  if (data.version !== EXPORT_VERSION) throw new ImportFileError("badVersion", { version: data.version });
  if (!data.project || typeof data.project.state !== "object" || data.project.state === null || Array.isArray(data.project.state)) throw new ImportFileError("noState");
  return data;
}

/** An export file built from a project object already held by the page or the device copy. */
export function buildExportFile(project) {
  return {
    format: EXPORT_FORMAT,
    version: EXPORT_VERSION,
    exported_at: new Date().toISOString(),
    note: "Portable Eden Designer project. It contains your own drawings, notes and any photos you added; keep it private. It contains no access token. Measurements keep their recorded provenance (measured / estimated / unknown).",
    project: Object.fromEntries(["id", "name", "pathway", "state", "revision", "created_at", "updated_at"].map(k => [k, project?.[k] ?? null])),
  };
}

export function compactBytes(data) { return new Blob([JSON.stringify(data)]).size; }

export function downloadJsonFile(data, filename) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = filename; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
export function downloadProjectFile(data, name) { downloadJsonFile(data, exportFileName(name)); }

export async function readProjectFile(file) {
  const mb = (n) => Math.round((n / 1024 / 1024) * 10) / 10;
  // A pretty-printed file is larger than its compact form, so only reject early when it is far too big.
  if (file.size > MAX_IMPORT_BYTES * 2) throw new ImportFileError("tooLarge", { size: mb(file.size), max: mb(MAX_IMPORT_BYTES) });
  let data;
  try { data = JSON.parse(await file.text()); } catch { throw new ImportFileError("notJson"); }
  validateExport(data);
  const size = compactBytes(data);
  if (size > MAX_IMPORT_BYTES) throw new ImportFileError("tooLarge", { size: mb(size), max: mb(MAX_IMPORT_BYTES) });
  return data;
}
