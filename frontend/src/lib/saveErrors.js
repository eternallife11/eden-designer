// Which message explains a failed save, based on what really happened to the user's edits.
export function saveFailKey(err) {
  if (err?.name === "ConflictError") return "save.failed.conflict";
  const status = err?.response?.status;
  if (status === 413) return "save.failed.tooLarge";
  if (status === 401 || status === 403) return "save.failed.access";
  if (status === 400 || status === 422) return "save.failed.invalid";
  return err?.draftKept ? "save.failed.device" : "save.failed.memory";
}
