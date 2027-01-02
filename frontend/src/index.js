import React from "react";
import ReactDOM from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import "@/index.css";
import App from "@/App";
import { I18nProvider } from "@/i18n";
import { TipsProvider } from "@/components/onboarding/TipsContext";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60_000,
      refetchOnWindowFocus: false,
    },
  },
});

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <I18nProvider>
        <TipsProvider>
          <App />
        </TipsProvider>
      </I18nProvider>
    </QueryClientProvider>
  </React.StrictMode>,
);

// The public beta works offline once opened, and can be installed from the browser.
// The server build (with accounts) does not register the worker.
if (process.env.REACT_APP_DEMO === "1" && "serviceWorker" in navigator
  && (window.location.protocol === "https:" || ["localhost", "127.0.0.1"].includes(window.location.hostname))) {
  window.addEventListener("load", () => { navigator.serviceWorker.register("./sw.js").catch(() => {}); });
}
