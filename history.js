// What was sent and received, kept on this device only (IndexedDB). If storage is refused, the chat still works.
(function (root) {
  "use strict";
  const MAX_ITEMS = 100, MAX_BYTES = 200 * 1024 * 1024;

  // Given items oldest first, the ids to forget so that the newest ones fit both limits
  function overflow(items, maxItems = MAX_ITEMS, maxBytes = MAX_BYTES) {
    let count = 0, bytes = 0;
    const drop = [];
    for (let i = items.length - 1; i >= 0; i--) {
      count++;
      bytes += items[i].blob ? items[i].blob.size : 0;
      if (count > maxItems || (bytes > maxBytes && count > 1)) drop.push(items[i].id);
    }
    return drop;
  }

  let dbp;
  const open = () => dbp || (dbp = new Promise((res, rej) => {
    const r = indexedDB.open("sharpt-drop", 1);
    r.onupgradeneeded = () => r.result.createObjectStore("items", { keyPath: "id", autoIncrement: true });
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  }));
  const run = async (mode, work) => {
    const db = await open();
    return new Promise((res, rej) => {
      const tx = db.transaction("items", mode), req = work(tx.objectStore("items"));
      tx.oncomplete = () => res(req && req.result);
      tx.onerror = tx.onabort = () => rej(tx.error);
    });
  };

  const api = {
    overflow,
    all: () => run("readonly", (s) => s.getAll()),
    async add(item) {
      item.id = await run("readwrite", (s) => s.add(item));
      const old = overflow(await api.all());
      if (old.length) await run("readwrite", (s) => { old.forEach((id) => s.delete(id)); });
      return old;
    },
    put: (item) => run("readwrite", (s) => s.put(item)),
    remove: (id) => run("readwrite", (s) => s.delete(id)),
    clear: () => run("readwrite", (s) => s.clear())
  };
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.DropHistory = api;
})(this);
