// Things shared to the installed app, held on the phone until they are sent or discarded
(function (root) {
  "use strict";
  const open = () => new Promise((res, rej) => {
    const r = indexedDB.open("sharpt-drop-share", 1);
    r.onupgradeneeded = () => r.result.createObjectStore("shared", { autoIncrement: true });
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  });
  const run = async (mode, work) => {
    const db = await open();
    return new Promise((res, rej) => {
      const tx = db.transaction("shared", mode), req = work(tx.objectStore("shared"));
      tx.oncomplete = () => { db.close(); res(req && req.result); };
      tx.onerror = tx.onabort = () => { db.close(); rej(tx.error); };
    });
  };
  root.DropShare = {
    add: (entry) => run("readwrite", (s) => s.add(entry)),
    all: () => run("readonly", (s) => s.getAll()),
    clear: () => run("readwrite", (s) => s.clear())
  };
})(self);