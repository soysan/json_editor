import React, { useState, useRef, useEffect } from "react";

import type { JsonValue, JsonObject, JsonArray, Path } from "@/types";
import { parseJsonInput } from "@/utils/jsonUtils";
import styles from "./JsonNode.module.css";

interface JsonNodeProps {
  nodeKey: string | number | null;
  value: JsonValue;
  path: Path;
  depth: number;
  isFirst: boolean;
  isLast: boolean;
  isArrayItem: boolean;
  onUpdate: (path: Path, value: JsonValue) => void;
  onDelete: (path: Path) => void;
  onAddChild: (path: Path, key: string, value: JsonValue) => void;
  onMove: (path: Path, direction: "up" | "down") => void;
  onRenameKey: (path: Path, newKey: string) => void;
}

function valueClass(v: JsonValue): string {
  if (v === null) return styles.valueNull;
  switch (typeof v) {
    case "string":
      return styles.valueString;
    case "number":
      return styles.valueNumber;
    case "boolean":
      return styles.valueBoolean;
    default:
      return "";
  }
}

function primitiveLabel(v: JsonValue): string {
  if (v === null) return "null";
  if (typeof v === "string") return `"${v}"`;
  return String(v);
}

// ---------------------------------------------------------------------------

interface ActionBtnProps {
  onClick: () => void;
  title?: string;
  danger?: boolean;
  children: React.ReactNode;
}

const ActionBtn: React.FC<ActionBtnProps> = ({ onClick, title, danger, children }) => (
  <button
    title={title}
    className={`${styles.actionBtn} ${danger ? styles.actionBtnDanger : ""}`}
    onClick={(e) => {
      e.stopPropagation();
      onClick();
    }}
  >
    {children}
  </button>
);

// ---------------------------------------------------------------------------

const JsonNode: React.FC<JsonNodeProps> = ({
  nodeKey,
  value,
  path,
  depth,
  isFirst,
  isLast,
  isArrayItem,
  onUpdate,
  onDelete,
  onAddChild,
  onMove,
  onRenameKey,
}) => {
  const [collapsed, setCollapsed] = useState(depth >= 3);
  const [editingValue, setEditingValue] = useState(false);
  const [editingKey, setEditingKey] = useState(false);
  const [addingChild, setAddingChild] = useState(false);
  const [editValueText, setEditValueText] = useState("");
  const [editKeyText, setEditKeyText] = useState("");
  const [newChildKey, setNewChildKey] = useState("");
  const [newChildValue, setNewChildValue] = useState("");

  const valueInputRef = useRef<HTMLInputElement>(null);
  const keyInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (editingValue) valueInputRef.current?.focus();
  }, [editingValue]);

  useEffect(() => {
    if (editingKey) keyInputRef.current?.focus();
  }, [editingKey]);

  const isObj = value !== null && typeof value === "object" && !Array.isArray(value);
  const isArr = Array.isArray(value);
  const isPrim = !isObj && !isArr;

  const childCount = isObj
    ? Object.keys(value as JsonObject).length
    : isArr
      ? (value as JsonArray).length
      : 0;

  const isRoot = path.length === 0;
  // Only the dynamic indent is kept as inline style
  const indentStyle = { paddingLeft: `${depth * 20}px` };

  // ---- commit handlers ---------------------------------------------------

  const commitValueEdit = () => {
    try {
      onUpdate(path, parseJsonInput(editValueText));
    } catch {
      // Revert on invalid input
    }
    setEditingValue(false);
  };

  const commitKeyEdit = () => {
    const trimmed = editKeyText.trim();
    if (trimmed && trimmed !== String(nodeKey)) onRenameKey(path, trimmed);
    setEditingKey(false);
  };

  const commitAddChild = () => {
    const key = isArr ? String(childCount) : newChildKey.trim();
    if (!key && !isArr) return;
    try {
      onAddChild(path, key, parseJsonInput(newChildValue || "null"));
    } catch {
      onAddChild(path, key, newChildValue);
    }
    setAddingChild(false);
    setNewChildKey("");
    setNewChildValue("");
  };

  // ---- helper sub-renders ------------------------------------------------

  const renderKeySpan = () => {
    if (nodeKey === null) return null;

    if (editingKey) {
      return (
        <span>
          <input
            ref={keyInputRef}
            value={editKeyText}
            onChange={(e) => setEditKeyText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") commitKeyEdit();
              if (e.key === "Escape") setEditingKey(false);
            }}
            onBlur={commitKeyEdit}
            className={styles.inlineInput}
            style={{ width: "120px" }}
          />
          <span className={styles.punct}>{': '}</span>
        </span>
      );
    }

    return (
      <span>
        {isArrayItem ? (
          <span className={styles.arrayIndex}>{nodeKey}</span>
        ) : (
          <span
            className={styles.key}
            onDoubleClick={() => {
              setEditKeyText(String(nodeKey));
              setEditingKey(true);
            }}
            title="Double-click to rename"
          >
            "{nodeKey}"
          </span>
        )}
        <span className={styles.punct}>{': '}</span>
      </span>
    );
  };

  // Actions are always rendered; CSS handles visibility via .row:hover .actions
  const renderActions = () => (
    <span className={styles.actions}>
      {!isFirst && !isRoot && (
        <ActionBtn onClick={() => onMove(path, "up")} title="Move up">
          ▲
        </ActionBtn>
      )}
      {!isLast && !isRoot && (
        <ActionBtn onClick={() => onMove(path, "down")} title="Move down">
          ▼
        </ActionBtn>
      )}
      {(isObj || isArr) && (
        <ActionBtn onClick={() => setAddingChild(true)} title="Add child">
          +
        </ActionBtn>
      )}
      {isPrim && (
        <ActionBtn
          onClick={() => {
            setEditValueText(primitiveLabel(value));
            setEditingValue(true);
          }}
          title="Edit value"
        >
          ✎
        </ActionBtn>
      )}
      {!isArrayItem && !isRoot && nodeKey !== null && (
        <ActionBtn
          onClick={() => {
            setEditKeyText(String(nodeKey));
            setEditingKey(true);
          }}
          title="Rename key"
        >
          K
        </ActionBtn>
      )}
      {!isRoot && (
        <ActionBtn onClick={() => onDelete(path)} title="Delete" danger>
          ✕
        </ActionBtn>
      )}
    </span>
  );

  // ---- render: primitive -------------------------------------------------

  if (isPrim) {
    return (
      <div className={styles.row} style={indentStyle}>
        <span className={styles.iconSlot} />
        {renderKeySpan()}
        {editingValue ? (
          <input
            ref={valueInputRef}
            value={editValueText}
            onChange={(e) => setEditValueText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") commitValueEdit();
              if (e.key === "Escape") setEditingValue(false);
            }}
            onBlur={commitValueEdit}
            className={styles.inlineInput}
            style={{ width: "200px" }}
          />
        ) : (
          <span
            className={valueClass(value)}
            onDoubleClick={() => {
              setEditValueText(primitiveLabel(value));
              setEditingValue(true);
            }}
            title="Double-click to edit"
          >
            {primitiveLabel(value)}
          </span>
        )}
        {renderActions()}
      </div>
    );
  }

  // ---- render: object / array --------------------------------------------

  const open = isArr ? "[" : "{";
  const close = isArr ? "]" : "}";

  return (
    <div>
      {/* Opening row */}
      <div className={styles.row} style={indentStyle}>
        <button className={styles.toggleBtn} onClick={() => setCollapsed((c) => !c)}>
          {collapsed ? "▶" : "▼"}
        </button>
        {renderKeySpan()}
        <span className={styles.bracket}>{open}</span>
        {collapsed && (
          <span className={styles.collapseHint} onClick={() => setCollapsed(false)}>
            &nbsp;{isObj ? `{ ${childCount} }` : `[ ${childCount} ]`}
          </span>
        )}
        {renderActions()}
      </div>

      {/* Children */}
      {!collapsed && (
        <>
          {isArr
            ? (value as JsonArray).map((item, i) => (
              <JsonNode
                key={i}
                nodeKey={i}
                value={item}
                path={[...path, i]}
                depth={depth + 1}
                isFirst={i === 0}
                isLast={i === (value as JsonArray).length - 1}
                isArrayItem={true}
                onUpdate={onUpdate}
                onDelete={onDelete}
                onAddChild={onAddChild}
                onMove={onMove}
                onRenameKey={onRenameKey}
              />
            ))
            : Object.entries(value as JsonObject).map(([k, v], i, arr) => (
              <JsonNode
                key={k}
                nodeKey={k}
                value={v}
                path={[...path, k]}
                depth={depth + 1}
                isFirst={i === 0}
                isLast={i === arr.length - 1}
                isArrayItem={false}
                onUpdate={onUpdate}
                onDelete={onDelete}
                onAddChild={onAddChild}
                onMove={onMove}
                onRenameKey={onRenameKey}
              />
            ))}

          {/* Add-child form */}
          {addingChild && (
            <div
              className={styles.addChildForm}
              style={{ paddingLeft: `${(depth + 1) * 20}px` }}
            >
              {!isArr && (
                <input
                  autoFocus
                  placeholder="key"
                  value={newChildKey}
                  onChange={(e) => setNewChildKey(e.target.value)}
                  className={styles.inlineInput}
                  style={{ width: "100px" }}
                />
              )}
              <input
                autoFocus={isArr}
                placeholder="value (JSON)"
                value={newChildValue}
                onChange={(e) => setNewChildValue(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") commitAddChild();
                  if (e.key === "Escape") setAddingChild(false);
                }}
                className={styles.inlineInput}
                style={{ width: "160px" }}
              />
              <ActionBtn onClick={commitAddChild} title="Confirm">
                ✓
              </ActionBtn>
              <ActionBtn onClick={() => setAddingChild(false)} title="Cancel">
                ✕
              </ActionBtn>
            </div>
          )}
        </>
      )}

      {/* Closing bracket */}
      {!collapsed && (
        <div className={styles.closeBracket} style={indentStyle}>
          <span className={styles.bracket}>{close}</span>
        </div>
      )}
    </div>
  );
};

export default JsonNode;
