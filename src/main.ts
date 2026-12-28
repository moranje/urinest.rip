import { createApp } from "vue";
import { createPinia } from "pinia";
import App from "./App.vue";
import router from "./router/index";
import { handleError } from "./lib/errors";
import { initErrorContext } from "./lib/error-context";
import { initLogSink } from "./lib/log-sink";
import { isSkippedViewTransition } from "./lib/view-transition";
import { initWebVitalsTelemetry } from "./lib/web-vitals";

const app = createApp(App);
app.use(createPinia());
app.use(router);

// Global error handlers
app.config.errorHandler = (err, _instance, info) => {
  handleError(err as Error, `vue:${info}`);
};

window.addEventListener("unhandledrejection", (e) => {
  e.preventDefault();
  if (isSkippedViewTransition(e.reason)) return;
  handleError(e.reason, "unhandled-rejection");
});

window.addEventListener("error", (e) => {
  handleError(e.error ?? new Error(e.message), "window:error", {
    filename: e.filename,
    lineno: e.lineno,
    colno: e.colno,
  });
});

// Initialize error context, log sink, and web vitals
initErrorContext();
initLogSink();
initWebVitalsTelemetry();

app.mount("#app");

// Page URLs can identify clinical routes. Keep external traffic measurement opt-in.
if (import.meta.env.PROD && import.meta.env.VITE_ENABLE_ANALYTICS === "true") {
  const script = document.createElement("script");
  script.src = "https://stats.oranje.wtf/script.js";
  script.dataset.websiteId = "5a78018c-2afb-424a-aa8d-ac9a8cdfcb0f";
  document.head.append(script);
}
