import { useState, useCallback } from "react";

import type { JsonValue, Path, ViewMode } from "@/types";
import {
  setValueAtPath,
  deleteAtPath,
  moveItem,
  renameKey,
  addEntry,
  formatJson,
} from "@/utils/jsonUtils";

export interface UseJsonEditorReturn {
  data: JsonValue | null;
  filename: string;
  viewMode: ViewMode;
  isDirty: boolean;
  rawJson: string;
  setViewMode: (mode: ViewMode) => void;
  importFromFile: (file: File) => Promise<void>;
  exportToFile: () => void;
  updateValue: (path: Path, value: JsonValue) => void;
  deleteEntry: (path: Path) => void;
  addChildEntry: (path: Path, key: string, value: JsonValue) => void;
  moveEntry: (path: Path, direction: "up" | "down") => void;
  renameEntry: (path: Path, newKey: string) => void;
  updateRawJson: (raw: string) => void;
  reset: () => void;
}

export function useJsonEditor(): UseJsonEditorReturn {
  const [data, setData] = useState<JsonValue | null>(null);
  const [filename, setFilename] = useState("untitled.json");
  const [viewMode, setViewMode] = useState<ViewMode>("tree");
  const [isDirty, setIsDirty] = useState(false);
  const [rawJson, setRawJson] = useState("");

  const syncRaw = (value: JsonValue) => setRawJson(formatJson(value));

  const importFromFile = useCallback(async (file: File) => {
    const text = await file.text();
    const parsed = JSON.parse(text) as JsonValue;
    setData(parsed);
    setFilename(file.name);
    setRawJson(formatJson(parsed));
    setIsDirty(false);
  }, []);

  const exportToFile = useCallback(() => {
    if (data === null) return;
    const blob = new Blob([formatJson(data)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = filename;
    anchor.click();
    URL.revokeObjectURL(url);
    setIsDirty(false);
  }, [data, filename]);

  const updateValue = useCallback((path: Path, value: JsonValue) => {
    setData((prev) => {
      const updated = prev === null ? value : setValueAtPath(prev, path, value);
      syncRaw(updated);
      return updated;
    });
    setIsDirty(true);
  }, []);

  const deleteEntry = useCallback((path: Path) => {
    setData((prev) => {
      if (prev === null) return null;
      const updated = deleteAtPath(prev, path);
      syncRaw(updated);
      return updated;
    });
    setIsDirty(true);
  }, []);

  const addChildEntry = useCallback((path: Path, key: string, value: JsonValue) => {
    setData((prev) => {
      if (prev === null) return null;
      const updated = addEntry(prev, path, key, value);
      syncRaw(updated);
      return updated;
    });
    setIsDirty(true);
  }, []);

  const moveEntry = useCallback((path: Path, direction: "up" | "down") => {
    setData((prev) => {
      if (prev === null) return null;
      const updated = moveItem(prev, path, direction);
      syncRaw(updated);
      return updated;
    });
    setIsDirty(true);
  }, []);

  const renameEntry = useCallback((path: Path, newKey: string) => {
    setData((prev) => {
      if (prev === null) return null;
      const updated = renameKey(prev, path, newKey);
      syncRaw(updated);
      return updated;
    });
    setIsDirty(true);
  }, []);

  const updateRawJson = useCallback((raw: string) => {
    setRawJson(raw);
    try {
      const parsed = JSON.parse(raw) as JsonValue;
      setData(parsed);
      setIsDirty(true);
    } catch {
      // Keep current tree state while raw JSON is invalid
    }
  }, []);

  const reset = useCallback(() => {
    setData(null);
    setFilename("untitled.json");
    setRawJson("");
    setIsDirty(false);
  }, []);

  return {
    data,
    filename,
    viewMode,
    isDirty,
    rawJson,
    setViewMode,
    importFromFile,
    exportToFile,
    updateValue,
    deleteEntry,
    addChildEntry,
    moveEntry,
    renameEntry,
    updateRawJson,
    reset,
  };
}
