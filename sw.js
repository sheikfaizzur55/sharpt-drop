// Receives what Android's share menu sends to Sharpt Buddy. Nothing is cached and nothing is sent from here.
importScripts("share-store.js?v=5");

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "POST" || !new URL(e.request.url).pathname.endsWith("/share-target")) return;
  e.respondWith((async () => {
    try {
      const form = await e.request.formData();
      // Apps put a link in "text", "url" or both
      const words = [...new Set(["title", "text", "url"].map((k) => String(form.get(k) || "").trim()).filter(Boolean))].join("\n");
      const files = form.getAll("files").filter((f) => typeof f !== "string" && f.size);
      if (files.length) for (const file of files) await self.DropShare.add({ file });
      else if (words) await self.DropShare.add({ text: words });
    } catch { /* open the app anyway */ }
    return Response.redirect("index.html", 303);
  })());
});