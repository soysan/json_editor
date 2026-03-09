---
applyTo: "**"
---

# JSON Editor Project Instructions

## Overview

Full-stack JSON editor: TypeScript (React 19 + Vite 6) frontend + Python 3.12 (FastAPI) backend.

## Dependency Management

### Python — uv

- Use **uv** for all Python dependency management (never `pip install` directly)
- Dev dependencies are declared in `[dependency-groups]` in `pyproject.toml`
- `uv.lock` is committed to the repository for reproducible installs
- Common commands:
  - `uv sync` — install all dependencies (including dev group)
  - `uv run <cmd>` — run a command in the managed environment
  - `uv add <pkg>` / `uv add --dev <pkg>` — add a dependency

### Node — npm

- Use **npm** for frontend dependency management
- `package-lock.json` is committed

## Code Style

### Python (PEP 8)

- Use **ruff** for linting and formatting (`line-length = 88`, `target-version = "py312"`)
- Type annotations required on **all** function signatures
- Use **pydantic v2** `BaseModel` for all request/response models
- Docstrings (Google style) on all public functions and classes
- Import order: stdlib → third-party → local, each group separated by a blank line
- No `from __future__ import annotations` — use built-in generics (`list[str]`, `dict[str, int]`)

### TypeScript (Prettier)

- Config: see `frontend/.prettierrc` — 2-space indent, trailing commas, 100-char width, double quotes
- **Strict TypeScript**: no `any`, no non-null assertions (`!`) without an explanatory comment
- Functional React components with explicit `React.FC<Props>` type
- Custom types go in `src/types/index.ts`; import with the `@/` alias
- Path alias: `@/` → `src/`

### CSS

- **No inline styles** — do not use `style={{...}}` props in React components
- Each component has a co-located CSS Modules file: `ComponentName.module.css`
- Import with: `import styles from "./ComponentName.module.css"`
- Use `className={styles.foo}` or template literals for conditional classes
- Exception: purely **dynamic values** that cannot be expressed in CSS (e.g., `paddingLeft: \`${depth * 20}px\``) may remain as inline `style` props — keep them minimal

## Project Structure

```
json_editor/
├── .github/
│   └── copilot-instructions.md
├── backend/               # Python FastAPI
│   └── app/
│       ├── main.py        # App entry point & middleware
│       └── routers/       # Route handlers (one file per resource)
└── frontend/              # TypeScript + React (Vite)
    └── src/
        ├── components/    # React components (PascalCase.tsx + PascalCase.module.css)
        ├── hooks/         # Custom React hooks (camelCase.ts)
        ├── types/         # TypeScript type definitions
        └── utils/         # Pure utility functions (camelCase.ts)
```

## File Naming

- Python: `snake_case.py`
- TypeScript components: `PascalCase.tsx`
- TypeScript utilities / hooks: `camelCase.ts`

## API Conventions

- All endpoints under `/api/json/`
- JSON request/response bodies; always use Pydantic models
- HTTP errors via `HTTPException` — never return error info in 200 responses
- Backend dev server: port **8000**; Frontend dev server: port **5173**
- Frontend proxies `/api` to backend via Vite config

## JSON Editor Domain

- `JsonValue` = `string | number | boolean | null | JsonObject | JsonArray`
- `Path` = `(string | number)[]` — navigation path into nested JSON
- All mutation utilities are **pure functions** in `src/utils/jsonUtils.ts`
- Never mutate state directly — always return new objects/arrays (immutable updates)
