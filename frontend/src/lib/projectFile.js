// Portable project files: download an export, and read/validate a file before importing it.
export const EXPORT_FORMAT = "eden-designer-project";
export const EXPORT_VERSION = 1;
export const MAX_IMPORT_BYTES = 6 * 1024 * 1024;

export function exportFileName(name = "project", date = new Date()) {
  const slug = String(name).toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 50) || "project";
  return `eden-${slug}-${date.toISOString().slice(0, 10)}.json`;
}

export function validateExport(data) {
  if (!data || typeof data !== "object") throw new Error("That file is not an Eden Designer project.");
  if (data.format !== EXPORT_FORMAT) throw new Error("That file is not an Eden Designer project export.");
  if (data.version !== EXPORT_VERSION) throw new Error(`This file uses export version ${data.version}, which this version cannot read.`);
  if (!data.project || typeof data.project.state !== "object" || Array.isArray(data.project.state)) throw new Error("The file has no project data.");
  return data;
}

export function downloadProjectFile(data, name) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = exportFileName(name); document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function readProjectFile(file) {
  if (file.size > MAX_IMPORT_BYTES) throw new Error("That file is too large to import (over 6 MB). Shrink or remove photos first.");
  let data;
  try { data = JSON.parse(await file.text()); } catch { throw new Error("That file is not valid JSON."); }
  return validateExport(data);
}
