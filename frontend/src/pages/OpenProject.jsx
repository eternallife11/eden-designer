import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Nav } from "@/components/Nav";
import { getProject, parsePrivateLinkHash, rememberProject } from "@/lib/api";

/** Opens a project from a private link (/open#p=ID&t=TOKEN). The fragment never reaches the server logs. */
export default function OpenProject() {
  const navigate = useNavigate();
  const [message, setMessage] = useState("Opening your project…");
  useEffect(() => {
    const link = parsePrivateLinkHash(window.location.hash);
    if (!link) { setMessage("This private link is incomplete."); return; }
    rememberProject(link.id, link.token);
    window.history.replaceState(null, "", "/open");
    getProject(link.id)
      .then(p => { rememberProject(p.id, link.token, p.name); navigate(`/project/${p.id}/workspace`, { replace: true }); })
      .catch(err => setMessage(err?.response?.status === 403 ? "This private link no longer opens the project (its token was replaced)." : "Could not open the project right now. Check your connection and try the link again."));
  }, [navigate]);
  return <div className="min-h-screen"><Nav /><main className="max-w-2xl mx-auto px-5 py-10"><p data-testid="open-project-status">{message}</p><Link to="/projects" className="underline text-sm mt-4 inline-block">Your projects on this device →</Link></main></div>;
}
