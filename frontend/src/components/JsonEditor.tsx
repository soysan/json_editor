import React, { Suspense, lazy } from "react";

import type { JsonValue, Path, ViewMode } from "@/types";
import JsonTree from "./JsonTree";
import editorStyles from "./JsonEditor.module.css";

// Monaco Editor is large — load it lazily to keep the initial bundle small
const MonacoEditor = lazy(() => import("@monaco-editor/react"));

interface JsonEditorProps {
  data: JsonValue;
  viewMode: ViewMode;
  rawJson: string;
  onUpdate: (path: Path, value: JsonValue) => void;
  onDelete: (path: Path) => void;
  onAddChild: (path: Path, key: string, value: JsonValue) => void;
  onMove: (path: Path, direction: "up" | "down") => void;
  onRenameKey: (path: Path, newKey: string) => void;
  onRawChange: (raw: string) => void;
}

const JsonEditor: React.FC<JsonEditorProps> = ({
  data,
  viewMode,
  rawJson,
  onUpdate,
  onDelete,
  onAddChild,
  onMove,
  onRenameKey,
  onRawChange,
}) => {
  if (viewMode === "raw") {
    return (
      <Suspense
        fallback={
          <div className={editorStyles.loading}>Loading editor…</div>
        }
      >
        <MonacoEditor
          height="100%"
          language="json"
          theme="vs-dark"
          value={rawJson}
          onChange={(val) => onRawChange(val ?? "")}
          options={{
            minimap: { enabled: false },
            fontSize: 13,
            wordWrap: "on",
            automaticLayout: true,
            formatOnPaste: true,
          }}
        />
      </Suspense>
    );
  }

  return (
    <JsonTree
      data={data}
      onUpdate={onUpdate}
      onDelete={onDelete}
      onAddChild={onAddChild}
      onMove={onMove}
      onRenameKey={onRenameKey}
    />
  );
};

export default JsonEditor;
