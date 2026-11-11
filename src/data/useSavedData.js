import { useEffect, useRef, useState } from "react";
import { createInitialData } from "./defaultData.js";
import { readSavedData, STORAGE_KEY, writeSavedData } from "./storage.js";

function loadSession(saved = readSavedData(), revision = 0) {
  return {
    data: saved.data ?? createInitialData(),
    raw: saved.raw,
    issue: saved.kind ? saved : null,
    dirty: false,
    undo: null,
    revision,
  };
}

export function useSavedData() {
  const [session, setSession] = useState(loadSession);
  const current = useRef(session);

  function publish(next) {
    current.current = next;
    setSession(next);
  }

  useEffect(() => {
    function onStorage(event) {
      if (event.key !== STORAGE_KEY && event.key !== null) return;
      const saved = readSavedData();
      const latest = current.current;
      if (saved.kind === "unavailable" || saved.raw === latest.raw) return;
      const next = { ...latest, issue: { kind: "conflict", raw: saved.raw } };
      current.current = next;
      setSession(next);
    }

    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  function persist(next, expectedRaw = next.raw) {
    const result = writeSavedData(next.data, expectedRaw);
    if (result.kind) {
      publish({ ...next, raw: expectedRaw, issue: result, dirty: true });
    } else {
      publish({ ...next, raw: result.raw, issue: null, dirty: false });
    }
  }

  function commit(data, { undo = null, replace = false } = {}) {
    const latest = current.current;
    const next = { ...latest, data, undo, dirty: true, revision: latest.revision + Number(replace) };
    if (latest.issue?.kind === "conflict" || (latest.issue?.kind === "invalid" && !replace)) {
      publish(next);
    } else {
      persist(next);
    }
  }

  function retry() {
    const latest = current.current;
    if (latest.dirty) persist(latest);
    else publish(loadSession(readSavedData(), latest.revision + 1));
  }

  function reloadSaved() {
    const latest = current.current;
    const saved = readSavedData();
    if (saved.kind) {
      const issue = { ...latest.issue, error: saved.error };
      if (saved.raw !== undefined) issue.raw = saved.raw;
      publish({ ...latest, issue });
    } else {
      publish(loadSession(saved, latest.revision + 1));
    }
  }

  function keepCurrent() {
    const latest = current.current;
    persist(latest, latest.issue.raw);
  }

  function dismissUndo() {
    publish({ ...current.current, undo: null });
  }

  return { ...session, commit, retry, reloadSaved, keepCurrent, dismissUndo };
}
