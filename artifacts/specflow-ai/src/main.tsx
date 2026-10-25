import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { Analytics } from "@vercel/analytics/react";
import { SpeedInsights } from "@vercel/speed-insights/react";
import App from "./App";
import { apiServerUrl } from "@/lib/runtime";
import { initializeGoogleAnalytics } from "@/lib/google-analytics";
import { setBaseUrl } from "@workspace/api-client-react";
import "./index.css";

const root = document.getElementById("root");

if (!root) {
  throw new Error("Root element not found.");
}

setBaseUrl(apiServerUrl);
initializeGoogleAnalytics();

createRoot(root).render(
  <StrictMode>
    <App />
    <Analytics />
    <SpeedInsights />
  </StrictMode>,
);
