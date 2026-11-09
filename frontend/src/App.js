import { lazy, Suspense } from "react";
import "@/App.css";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "sonner";
import Landing from "@/pages/Landing";
const Intake = lazy(() => import("@/pages/Intake"));
import Workspace from "@/pages/Workspace";
const Summary = lazy(() => import("@/pages/Summary"));
const Impact = lazy(() => import("@/pages/Impact"));
const Projects = lazy(() => import("@/pages/Projects"));
const QuickStart = lazy(() => import("@/pages/QuickStart"));

function App() {
  return (
    <BrowserRouter>
      <Toaster position="top-center" richColors closeButton />
      <Suspense fallback={<div className="p-6 text-sm" role="status">Opening your workspace…</div>}>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/quick" element={<QuickStart />} />
        <Route path="/projects" element={<Projects />} />
        <Route path="/project/:id/intake" element={<Intake />} />
        <Route path="/project/:id/workspace" element={<Workspace />} />
        <Route path="/project/:id/summary" element={<Summary />} />
        <Route path="/impact" element={<Impact />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      </Suspense>
    </BrowserRouter>
  );
}

export default App;
