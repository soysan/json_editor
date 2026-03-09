import React from "react";

import type { JsonValue, Path } from "@/types";
import JsonNode from "./JsonNode";
import styles from "./JsonTree.module.css";

interface JsonTreeProps {
  data: JsonValue;
  onUpdate: (path: Path, value: JsonValue) => void;
  onDelete: (path: Path) => void;
  onAddChild: (path: Path, key: string, value: JsonValue) => void;
  onMove: (path: Path, direction: "up" | "down") => void;
  onRenameKey: (path: Path, newKey: string) => void;
}

const JsonTree: React.FC<JsonTreeProps> = ({
  data,
  onUpdate,
  onDelete,
  onAddChild,
  onMove,
  onRenameKey,
}) => {
  return (
    <div className={styles.tree}>
      <JsonNode
        nodeKey={null}
        value={data}
        path={[]}
        depth={0}
        isFirst={true}
        isLast={true}
        isArrayItem={false}
        onUpdate={onUpdate}
        onDelete={onDelete}
        onAddChild={onAddChild}
        onMove={onMove}
        onRenameKey={onRenameKey}
      />
    </div>
  );
};

export default JsonTree;
