interface CaptureContext {
  extra?: Record<string, unknown>;
}

interface QueuedError {
  error: unknown;
  context?: CaptureContext;
}

type SentryModule = typeof import("@sentry/react");

const MAX_QUEUED_ERRORS = 25;

let sentryModule: SentryModule | null = null;
let initialized = false;
let initScheduled = false;
let initPromise: Promise<void> | null = null;
const pendingErrors: QueuedError[] = [];

function flushPendingErrors(Sentry: SentryModule): void {
  if (pendingErrors.length === 0) return;
  const queued = pendingErrors.splice(0, pendingErrors.length);
  for (const item of queued) {
    try {
      Sentry.captureException(item.error, item.context);
    } catch {
      // ignore telemetry flush failures
    }
  }
}

export function initTelemetry(): Promise<void> {
  if (initialized) return Promise.resolve();
  if (initPromise) return initPromise;

  initPromise = import("@sentry/react")
    .then((Sentry) => {
      Sentry.init({
        dsn:
          import.meta.env.VITE_SENTRY_DSN ||
          "https://e2b0fb148af7da4ee63379b4d9b76a6c@o4512519461863424.ingest.us.sentry.io/4512604879585280",
        release: `des@${typeof __APP_VERSION__ !== "undefined" ? __APP_VERSION__ : "1.0.0"}`,
        environment: import.meta.env.MODE,
        integrations: [Sentry.browserTracingIntegration()],
        tracesSampleRate: import.meta.env.PROD ? 0.2 : 1.0,
      });
      sentryModule = Sentry;
      initialized = true;
      flushPendingErrors(Sentry);
    })
    .catch(() => {
      initPromise = null;
    });

  return initPromise;
}

export function scheduleTelemetryInit(): void {
  if (initScheduled || initialized || typeof window === "undefined") return;
  initScheduled = true;

  const run = () => {
    void initTelemetry();
  };

  if (typeof window.requestIdleCallback === "function") {
    window.requestIdleCallback(run, { timeout: 3000 });
  } else {
    window.setTimeout(run, 1500);
  }
}

export function captureException(error: unknown, context?: CaptureContext): void {
  if (initialized && sentryModule) {
    sentryModule.captureException(error, context);
    return;
  }

  if (pendingErrors.length < MAX_QUEUED_ERRORS) {
    pendingErrors.push({ error, context });
  }

  void initTelemetry();
}
