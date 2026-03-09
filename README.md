# JSON Editor

ブラウザ上で JSON ファイルをインポート・編集・エクスポートできる Web アプリケーション。

## 機能

- **Import** — JSON ファイルをファイルダイアログまたはドラッグ&ドロップで読み込む
- **Tree View** — ネスト構造をツリー形式で表示・編集
  - 値のインライン編集（ダブルクリック）
  - オブジェクトキーのリネーム（ダブルクリック）
  - 要素の追加・削除
  - 要素の順序入れ替え（↑ / ↓ ボタン）
  - ノードの折りたたみ / 展開
- **Raw View** — Monaco Editor による直接 JSON 編集（シンタックスハイライト付き）
- **Export** — 整形済み JSON ファイルのダウンロード

## 技術スタック

| 役割 | 技術 |
|------|------|
| Frontend | React 19, TypeScript 5.7, Vite 6 |
| Backend | Python 3.12, FastAPI 0.115, uvicorn |
| JSON Editor UI | @monaco-editor/react 4.6 |
| Linting (Python) | ruff |
| Formatting (TypeScript) | Prettier 3.4 |

## プロジェクト構成

```
json_editor/
├── .github/
│   └── copilot-instructions.md   # Copilot コーディング規約
├── backend/
│   └── app/
│       ├── main.py               # FastAPI エントリーポイント
│       └── routers/
│           └── json_handler.py   # /api/json/* エンドポイント
└── frontend/
    └── src/
        ├── components/           # React コンポーネント
        │   ├── App.tsx
        │   ├── Toolbar.tsx
        │   ├── JsonEditor.tsx
        │   ├── JsonTree.tsx
        │   └── JsonNode.tsx
        ├── hooks/
        │   └── useJsonEditor.ts  # エディタ状態管理フック
        ├── types/
        │   └── index.ts          # 型定義
        └── utils/
            └── jsonUtils.ts      # Pure functions (immutable JSON 操作)
```

## セットアップ

### Frontend

```bash
cd frontend
npm install
npm run dev          # http://localhost:5173
```

### Backend

```bash
cd backend
uv sync                                    # install dependencies
uv run uvicorn app.main:app --reload       # http://localhost:8000
```

Add a new dependency:

```bash
uv add fastapi             # runtime dep
uv add --dev pytest        # dev dep
```

フロントエンドの Vite dev サーバーは `/api` へのリクエストをバックエンド（port 8000）に自動プロキシします。

## API エンドポイント

| Method | Path | 説明 |
|--------|------|------|
| `GET` | `/health` | ヘルスチェック |
| `POST` | `/api/json/upload` | JSON ファイルのアップロードとパース |
| `POST` | `/api/json/format` | JSON のフォーマット |
| `POST` | `/api/json/download` | 整形済み JSON ファイルのダウンロード |
| `POST` | `/api/json/validate` | JSON の検証 |

インタラクティブな API ドキュメント: http://localhost:8000/docs

## 開発コマンド

```bash
# TypeScript 型チェック
cd frontend && npm run type-check

# Prettier フォーマット
cd frontend && npm run format

# ESLint
cd frontend && npm run lint

# ruff チェック
cd backend && ruff check .

# ruff フォーマット
cd backend && ruff format .
```

## コード規約

詳細は [.github/copilot-instructions.md](.github/copilot-instructions.md) を参照。

- **Python**: PEP 8 準拠、ruff でチェック・フォーマット
- **TypeScript**: Prettier フォーマット、strict モード
- JSON 操作はすべて `src/utils/jsonUtils.ts` の pure function 経由（state の直接変更禁止）
