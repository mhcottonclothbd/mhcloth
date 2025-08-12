"use client";
import { useEffect } from "react";

export function ChunkReload() {
  useEffect(() => {
    const reloadWithBuster = () => {
      try {
        if (typeof caches !== "undefined" && caches.keys) {
          caches
            .keys()
            .then((keys) => keys.forEach((k) => caches.delete(k)))
            .catch(() => {});
        }
      } catch {}
      try {
        if (
          typeof navigator !== "undefined" &&
          navigator.serviceWorker?.getRegistrations
        ) {
          navigator.serviceWorker
            .getRegistrations()
            .then((registrations) =>
              registrations.forEach((registration) => registration.unregister())
            )
            .catch(() => {});
        }
      } catch {}
      try {
        const url = new URL(window.location.href);
        url.searchParams.set("v", String(Date.now()));
        window.location.replace(url.toString());
      } catch {
        window.location.reload();
      }
    };

    const handleError = (event: ErrorEvent) => {
      const message = event?.message || "";
      const name = (event as any)?.error?.name || "";
      if (
        name.includes("ChunkLoadError") ||
        message.includes("ChunkLoadError") ||
        message.includes("Loading chunk")
      ) {
        reloadWithBuster();
      }
    };

    const handleRejection = (event: PromiseRejectionEvent) => {
      const reason: any = event?.reason;
      const name = reason?.name || "";
      const message =
        reason?.message || (typeof reason === "string" ? reason : "");
      if (
        name.includes("ChunkLoadError") ||
        message.includes("ChunkLoadError") ||
        message.includes("Loading chunk")
      ) {
        reloadWithBuster();
      }
    };

    window.addEventListener("error", handleError);
    window.addEventListener("unhandledrejection", handleRejection);
    return () => {
      window.removeEventListener("error", handleError);
      window.removeEventListener("unhandledrejection", handleRejection);
    };
  }, []);

  return null;
}
