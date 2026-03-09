import type { JsonValue, JsonObject, JsonArray, Path } from "@/types";

/**
 * Retrieves the value at the given path within a JSON structure.
 */
export function getValueAtPath(data: JsonValue, path: Path): JsonValue {
  let current: JsonValue = data;
  for (const key of path) {
    if (current === null || typeof current !== "object") {
      throw new Error(`Cannot traverse path at key "${String(key)}": not an object or array`);
    }
    if (Array.isArray(current)) {
      current = (current as JsonArray)[key as number];
    } else {
      current = (current as JsonObject)[key as string];
    }
  }
  return current;
}

/**
 * Returns a new JSON structure with the value at the given path replaced.
 */
export function setValueAtPath(data: JsonValue, path: Path, newValue: JsonValue): JsonValue {
  if (path.length === 0) return newValue;

  const [head, ...tail] = path;

  if (Array.isArray(data)) {
    const newArr = [...data];
    newArr[head as number] =
      tail.length === 0 ? newValue : setValueAtPath(newArr[head as number], tail, newValue);
    return newArr;
  }

  if (data !== null && typeof data === "object") {
    const obj = data as JsonObject;
    return {
      ...obj,
      [head as string]:
        tail.length === 0 ? newValue : setValueAtPath(obj[head as string], tail, newValue),
    };
  }

  throw new Error("Cannot set value on a non-object/array");
}

/**
 * Returns a new JSON structure with the entry at the given path removed.
 */
export function deleteAtPath(data: JsonValue, path: Path): JsonValue {
  if (path.length === 0) throw new Error("Cannot delete the root value");

  const parentPath = path.slice(0, -1);
  const key = path[path.length - 1];
  const parent = parentPath.length === 0 ? data : getValueAtPath(data, parentPath);

  let newParent: JsonValue;

  if (Array.isArray(parent)) {
    const newArr = [...parent];
    newArr.splice(key as number, 1);
    newParent = newArr;
  } else if (parent !== null && typeof parent === "object") {
    newParent = Object.fromEntries(
      Object.entries(parent as JsonObject).filter(([k]) => k !== String(key)),
    );
  } else {
    throw new Error("Cannot delete from a non-object/array");
  }

  if (parentPath.length === 0) return newParent;
  return setValueAtPath(data, parentPath, newParent);
}

/**
 * Returns a new JSON structure with the entry at the given path moved up or down.
 * Works for both array elements and object keys.
 */
export function moveItem(data: JsonValue, path: Path, direction: "up" | "down"): JsonValue {
  const parentPath = path.slice(0, -1);
  const key = path[path.length - 1];
  const parent = parentPath.length === 0 ? data : getValueAtPath(data, parentPath);

  let newParent: JsonValue;

  if (Array.isArray(parent)) {
    const index = key as number;
    const targetIndex = direction === "up" ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= parent.length) return data;

    const newArr = [...parent];
    [newArr[index], newArr[targetIndex]] = [newArr[targetIndex], newArr[index]];
    newParent = newArr;
  } else if (parent !== null && typeof parent === "object") {
    const strKey = key as string;
    const keys = Object.keys(parent as JsonObject);
    const index = keys.indexOf(strKey);
    const targetIndex = direction === "up" ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= keys.length) return data;

    const newKeys = [...keys];
    [newKeys[index], newKeys[targetIndex]] = [newKeys[targetIndex], newKeys[index]];

    const obj = parent as JsonObject;
    const newObj: JsonObject = {};
    for (const k of newKeys) {
      newObj[k] = obj[k];
    }
    newParent = newObj;
  } else {
    return data;
  }

  if (parentPath.length === 0) return newParent;
  return setValueAtPath(data, parentPath, newParent);
}

/**
 * Returns a new JSON structure with an object key renamed, preserving insertion order.
 */
export function renameKey(data: JsonValue, path: Path, newKey: string): JsonValue {
  const parentPath = path.slice(0, -1);
  const oldKey = path[path.length - 1] as string;
  const parent = parentPath.length === 0 ? data : getValueAtPath(data, parentPath);

  if (Array.isArray(parent) || parent === null || typeof parent !== "object") {
    throw new Error("renameKey requires an object parent");
  }

  const obj = parent as JsonObject;
  const newObj: JsonObject = {};
  for (const k of Object.keys(obj)) {
    newObj[k === oldKey ? newKey : k] = obj[k];
  }

  if (parentPath.length === 0) return newObj;
  return setValueAtPath(data, parentPath, newObj);
}

/**
 * Returns a new JSON structure with an entry appended to the array or added to the object
 * at the given path.
 */
export function addEntry(
  data: JsonValue,
  path: Path,
  key: string,
  value: JsonValue,
): JsonValue {
  const target = path.length === 0 ? data : getValueAtPath(data, path);

  let newTarget: JsonValue;
  if (Array.isArray(target)) {
    newTarget = [...target, value];
  } else if (target !== null && typeof target === "object") {
    newTarget = { ...(target as JsonObject), [key]: value };
  } else {
    throw new Error("Cannot add an entry to a non-object/array");
  }

  if (path.length === 0) return newTarget;
  return setValueAtPath(data, path, newTarget);
}

/**
 * Parses a raw input string into a JsonValue.
 * Accepts any valid JSON literal; bare strings without delimiters are returned as-is.
 */
export function parseJsonInput(input: string): JsonValue {
  const trimmed = input.trim();
  try {
    return JSON.parse(trimmed) as JsonValue;
  } catch {
    // Treat unquoted input as a plain string
    if (
      !trimmed.startsWith('"') &&
      !trimmed.startsWith("{") &&
      !trimmed.startsWith("[")
    ) {
      return trimmed;
    }
    throw new Error(`Invalid JSON value: ${input}`);
  }
}

/** Serialises a JsonValue to a formatted string. */
export function formatJson(data: JsonValue, indent = 2): string {
  return JSON.stringify(data, null, indent);
}
