const SW_URL = "/sw.js";

function isPreviewOrDevHost(): boolean {
  if (typeof window === "undefined") return true;
  if (!import.meta.env.PROD) return true;
  try {
    if (window.self !== window.top) return true;
  } catch {
    return true;
  }
  const host = window.location.hostname;
  if (host.startsWith("id-preview--") || host.startsWith("preview--")) return true;
  if (host === "lovableproject.com" || host.endsWith(".lovableproject.com")) return true;
  if (host === "lovableproject-dev.com" || host.endsWith(".lovableproject-dev.com")) return true;
  if (host === "beta.lovable.dev" || host.endsWith(".beta.lovable.dev")) return true;
  if (new URLSearchParams(window.location.search).get("sw") === "off") return true;
  return false;
}

async function unregisterMatching() {
  if (!("serviceWorker" in navigator)) return;
  try {
    const regs = await navigator.serviceWorker.getRegistrations();
    await Promise.all(
      regs
        .filter((r) => {
          const url = r.active?.scriptURL || r.installing?.scriptURL || r.waiting?.scriptURL || "";
          return url.endsWith(SW_URL);
        })
        .map((r) => r.unregister()),
    );
  } catch {
    /* ignore */
  }
}

export async function registerPWA() {
  if (typeof window === "undefined" || !("serviceWorker" in navigator)) return;
  if (isPreviewOrDevHost()) {
    await unregisterMatching();
    return;
  }
  try {
    const hadController = !!navigator.serviceWorker.controller;
    const reg = await navigator.serviceWorker.register(SW_URL, { scope: "/" });

    // Check for a new version when the app returns to foreground and every 30 min,
    // so installed home-screen apps update without reinstalling.
    const check = () => {
      if (navigator.onLine) reg.update().catch(() => {});
    };
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "visible") check();
    });
    window.setInterval(check, 30 * 60 * 1000);

    // When a new version takes control, offer a one-tap reload instead of forcing it.
    let notified = false;
    navigator.serviceWorker.addEventListener("controllerchange", async () => {
      if (!hadController || notified) return;
      notified = true;
      const { toast } = await import("sonner");
      toast("Nuova versione dell'app disponibile", {
        duration: Infinity,
        action: { label: "Aggiorna", onClick: () => window.location.reload() },
      });
    });
  } catch (err) {
    console.warn("[PWA] service worker registration failed", err);
  }
}