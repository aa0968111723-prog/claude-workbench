# Claude 工作台

單一產品殼：做提示詞、問 Claude、看用量。

## 功能

- **今日** — 寫目標 → 選類型 → 產生提示詞 → 直接問 Claude
- **連線** — BYOK（API key 存 session，關分頁清除）
- **紀錄** — token / 成本 / 已存提示詞
- **更多** — 進階技術、LangChain 程式碼、情境保真度

## 現行模型（2026-08）

| 模型 | API ID | 價位 input/output /MTok |
|------|--------|-------------------------|
| Sonnet 5 | `claude-sonnet-5` | $2/$10 |
| Opus 5 | `claude-opus-5` | $5/$25 |
| Fable 5 | `claude-fable-5` | $10/$50 |
| Haiku 4.5 | `claude-haiku-4-5-20251001` | $1/$5 |

## 開發

```bash
npm install
npm run dev
```

開啟 http://localhost:5173

Vite 會把 `/api/anthropic` 代理到 `https://api.anthropic.com`。

## 建置 / 部署

```bash
npm run build
```

Vercel：`vercel.json` 已把 `/api/anthropic/*` rewrite 到 serverless `api/messages.ts`（從 `x-api-key` header 轉發）。
