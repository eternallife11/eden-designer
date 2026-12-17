import "@/App.css";
import { lazy, Suspense } from "react";
import { BrowserRouter, HashRouter, Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "sonner";
import Landing from "@/pages/Landing";
import DesignEntry from "@/pages/DesignEntry";
import Welcome from "@/pages/Welcome";
import PlaceStart from "@/pages/PlaceStart";
import Intake from "@/pages/Intake";
import Workspace from "@/pages/Workspace";
import Summary from "@/pages/Summary";
import Impact from "@/pages/Impact";
import Projects from "@/pages/Projects";
import OpenProject from "@/pages/OpenProject";
import QuickStart from "@/pages/QuickStart";
import QuickAdvice from "@/pages/QuickAdvice";
import PlantPalette from "@/pages/PlantPalette";
import ExpertNetwork from "@/pages/ExpertNetwork";
import FieldMode from "@/pages/FieldMode";
import FoodForestTemplates from "@/pages/FoodForestTemplates";
import DesignPathways from "@/pages/DesignPathways";
import PlantingList from "@/pages/PlantingList";
import Foundations from "@/pages/Foundations";
import SyntropicDesigner from "@/pages/SyntropicDesigner";
import VisualPlanner from "@/pages/VisualPlanner";
import MentorPage from "@/pages/MentorPage";
import WaterJourney from "@/pages/WaterJourney";
import ScenarioStudio from "@/pages/ScenarioStudio";
import ContourRow from "@/pages/ContourRow";
import PlantingDay from "@/pages/PlantingDay";
import FieldGuides from "@/pages/FieldGuides";
import About from "@/pages/About";
import Journey from "@/pages/Journey";
import MapsWishlist from "@/pages/MapsWishlist";
import DesignStudio from "@/pages/DesignStudio";
import StudioReport from "@/pages/StudioReport";
import { WelcomeGuide } from "@/components/onboarding/WelcomeGuide";
import { ConfirmHost } from "@/components/ConfirmHost";

const MapMode = lazy(() => import("@/pages/MapMode"));

function MapFallback(){
  return <div className="min-h-screen botanical-page-wash"><div className="max-w-7xl mx-auto px-5 py-10 text-sm text-[color:var(--ink-soft)]">Opening geographic Map Mode…</div></div>;
}

if (process.env.REACT_APP_DEMO === "1" && window.location.pathname === "/design") {
  window.history.replaceState(null, "", "/#/design");
}
const Router = process.env.REACT_APP_DEMO === "1" ? HashRouter : BrowserRouter;

function App() {
  return (
    <Router>
      <Toaster position="top-center" richColors closeButton />
      <WelcomeGuide />
      <ConfirmHost />
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/design" element={<DesignEntry />} />
        <Route path="/welcome" element={<Welcome />} />
        <Route path="/place" element={<PlaceStart />} />
        <Route path="/about" element={<About />} />
        <Route path="/guides" element={<FieldGuides />} />
        <Route path="/guides/:id" element={<FieldGuides />} />
        <Route path="/quick" element={<QuickStart />} />
        <Route path="/projects" element={<Projects />} />
        <Route path="/open" element={<OpenProject />} />
        <Route path="/project/:id/journey" element={<Journey />} />
        <Route path="/project/:id/maps" element={<MapsWishlist />} />
        <Route path="/project/:id/studio" element={<DesignStudio />} />
        <Route path="/project/:id/studio/report" element={<StudioReport />} />
        <Route path="/project/:id/intake" element={<Intake />} />
        <Route path="/project/:id/quick-advice" element={<QuickAdvice />} />
        <Route path="/project/:id/foundations" element={<Foundations />} />
        <Route path="/project/:id/water" element={<WaterJourney />} />
        <Route path="/project/:id/workspace" element={<Workspace />} />
        <Route path="/project/:id/visual-plan" element={<VisualPlanner />} />
        <Route path="/project/:id/map" element={<Suspense fallback={<MapFallback/>}><MapMode /></Suspense>} />
        <Route path="/project/:id/scenarios" element={<ScenarioStudio />} />
        <Route path="/project/:id/contour-row" element={<ContourRow />} />
        <Route path="/project/:id/planting-day" element={<PlantingDay />} />
        <Route path="/project/:id/mentor" element={<MentorPage />} />
        <Route path="/project/:id/field" element={<FieldMode />} />
        <Route path="/project/:id/pathways" element={<DesignPathways />} />
        <Route path="/project/:id/templates" element={<FoodForestTemplates />} />
        <Route path="/project/:id/syntropic-designer" element={<SyntropicDesigner />} />
        <Route path="/project/:id/syntropic" element={<SyntropicDesigner />} />
        <Route path="/project/:id/palette" element={<PlantPalette />} />
        <Route path="/project/:id/planting-list" element={<PlantingList />} />
        <Route path="/project/:id/experts" element={<ExpertNetwork />} />
        <Route path="/project/:id/summary" element={<Summary />} />
        <Route path="/impact" element={<Impact />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}

export default App;
