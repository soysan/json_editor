import React, { useRef } from "react";

import type { ViewMode } from "@/types";
import styles from "./Toolbar.module.css";

interface ToolbarProps {
  filename: string;
  viewMode: ViewMode;
  isDirty: boolean;
  hasData: boolean;
  onImport: (file: File) => void;
  onExport: () => void;
  onViewModeChange: (mode: ViewMode) => void;
  onReset: () => void;
}

const Toolbar: React.FC<ToolbarProps> = ({
  filename,
  viewMode,
  isDirty,
  hasData,
  onImport,
  onExport,
  onViewModeChange,
  onReset,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onImport(file);
      // Reset so the same file can be re-imported after reset
      e.target.value = "";
    }
  };

  return (
    <div className={styles.toolbar}>
      {/* Left actions */}
      <button className={`${styles.btn} ${styles.btnPrimary}`} onClick={() => fileInputRef.current?.click()}>
        📂 Import JSON
      </button>
      <input
        ref={fileInputRef}
        type="file"
        accept=".json,application/json"
        hidden
        onChange={handleFileChange}
      />

      {hasData && (
        <>
          <button className={`${styles.btn} ${styles.btnSuccess}`} onClick={onExport}>
            💾 Export JSON
          </button>
          <button className={`${styles.btn} ${styles.btnDanger}`} onClick={onReset}>
            🗑 Reset
          </button>

          {/* Filename */}
          <span className={`${styles.filename} ${isDirty ? styles.filenameDirty : ""}`}>
            {filename}
            {isDirty && " ●"}
          </span>

          {/* View mode toggle */}
          <div className={styles.viewModeGroup}>
            {(["tree", "raw"] as ViewMode[]).map((mode) => (
              <button
                key={mode}
                className={`${styles.viewModeBtn} ${viewMode === mode ? styles.viewModeBtnActive : ""}`}
                onClick={() => onViewModeChange(mode)}
              >
                {mode}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
};

export default Toolbar;
