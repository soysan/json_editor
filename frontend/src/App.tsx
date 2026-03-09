import React from "react";

import { useJsonEditor } from "@/hooks/useJsonEditor";
import Toolbar from "@/components/Toolbar";
import JsonEditor from "@/components/JsonEditor";
import styles from "./App.module.css";

const App: React.FC = () => {
  const {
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
  } = useJsonEditor();

  const handleImport = async (file: File) => {
    try {
      await importFromFile(file);
    } catch (err) {
      alert(`Import failed: ${err instanceof Error ? err.message : "Invalid JSON"}`);
    }
  };

  return (
    <div className={styles.app}>
      <Toolbar
        filename={filename}
        viewMode={viewMode}
        isDirty={isDirty}
        hasData={data !== null}
        onImport={handleImport}
        onExport={exportToFile}
        onViewModeChange={setViewMode}
        onReset={reset}
      />
      <main className={styles.main}>
        {data === null ? (
          <EmptyState onImport={handleImport} />
        ) : (
          <JsonEditor
            data={data}
            viewMode={viewMode}
            rawJson={rawJson}
            onUpdate={updateValue}
            onDelete={deleteEntry}
            onAddChild={addChildEntry}
            onMove={moveEntry}
            onRenameKey={renameEntry}
            onRawChange={updateRawJson}
          />
        )}
      </main>
    </div>
  );
};

// ---------------------------------------------------------------------------

interface EmptyStateProps {
  onImport: (file: File) => void;
}

const EmptyState: React.FC<EmptyStateProps> = ({ onImport }) => {
  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file) onImport(file);
  };

  return (
    <div
      className={styles.emptyState}
      onDrop={handleDrop}
      onDragOver={(e) => e.preventDefault()}
    >
      <div className={styles.emptyIcon}>📋</div>
      <p className={styles.emptyTitle}>Import a JSON file to get started</p>
      <p className={styles.emptyHint}>
        Click &ldquo;Import JSON&rdquo; above, or drag &amp; drop a .json file here
      </p>
    </div>
  );
};

export default App;
