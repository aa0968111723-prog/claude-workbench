import { useState } from "react";
import { useStore } from "./store";
import { cn } from "./lib/utils";

export default function App() {
  const { activeTab, setActiveTab } = useStore();

  return (
    <div className="min-h-screen flex flex-col max-w-4xl mx-auto px-4 py-8">
      <header className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <h1 className="text-2xl font-semibold">Claude 工作台</h1>
        <nav className="flex gap-1 bg-black/5 p-1 rounded-lg">
          {(["today", "connection", "history", "more"] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={cn(
                "px-4 py-1.5 rounded-md text-sm font-medium transition-colors",
                activeTab === tab
                  ? "bg-white shadow-sm text-black"
                  : "text-gray-600 hover:text-black hover:bg-white/30",
              )}
            >
              {tab === "today" && "今日"}
              {tab === "connection" && "連線"}
              {tab === "history" && "紀錄"}
              {tab === "more" && "更多"}
            </button>
          ))}
        </nav>
      </header>
      <main className="flex-1">
        {activeTab === "today" && <TodayView />}
        {activeTab === "connection" && <ConnectionView />}
        {activeTab === "history" && <HistoryView />}
        {activeTab === "more" && <MoreView />}
      </main>
    </div>
  );
}

function TodayView() {
  const { apiKey } = useStore();
  const [goal, setGoal] = useState("");
  const [type, setType] = useState("coding");
  const [model, setModel] = useState("claude-sonnet-5");
  const [prompt, setPrompt] = useState("");
  const [response, setResponse] = useState("");
  const [loading, setLoading] = useState(false);

  const generatePrompt = () => {
    if (!goal) return;
    setPrompt(
      `請扮演一位專業的 ${type === "coding" ? "資深工程師" : "文案寫手"}。\n\n我的目標是：${goal}\n\n請提供詳細且高品質的產出。`,
    );
  };

  const askClaude = async () => {
    if (!prompt) return;
    setLoading(true);
    setResponse("");

    if (!apiKey) {
      // 示範模式：不呼叫外部 API
      setTimeout(() => {
        setResponse(
          `【示範回覆】這是在沒有 API Key 的情況下產生的假資料。\n\n模型：${model}\n解析到的任務類型：${type}\n\n這是一段高品質的模擬產出，供您確認介面功能是否正常運作。`,
        );
        setLoading(false);
      }, 1000);
      return;
    }

    try {
      const res = await fetch("/api/anthropic/v1/messages", {
        method: "POST",
        headers: {
          "x-api-key": apiKey,
          "anthropic-version": "2023-06-01",
          "content-type": "application/json",
        },
        body: JSON.stringify({
          model: model,
          max_tokens: 1024,
          messages: [{ role: "user", content: prompt }],
        }),
      });

      const data = await res.json();
      if (data.error) {
        setResponse(`【錯誤】${data.error.message ?? data.error}`);
      } else {
        setResponse(data.content?.[0]?.text || "無回覆");
      }
    } catch {
      setResponse("【錯誤】網路請求失敗或被阻擋。");
    }
    setLoading(false);
  };

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
        <h2 className="text-lg font-semibold mb-4">1. 設定目標</h2>
        <div className="flex flex-wrap gap-3 mb-4">
          <input
            className="flex-1 min-w-[16rem] border border-gray-300 rounded-md px-3 py-2 bg-transparent focus:outline-none focus:ring-2 focus:ring-gray-400"
            placeholder="請輸入您今天的目標 (例如: 寫一個 React 組件)..."
            value={goal}
            onChange={(e) => setGoal(e.target.value)}
          />
          <select
            className="border border-gray-300 rounded-md px-3 py-2 bg-transparent focus:outline-none"
            value={type}
            onChange={(e) => setType(e.target.value)}
          >
            <option value="coding">程式開發</option>
            <option value="writing">文案撰寫</option>
            <option value="analysis">資料分析</option>
          </select>
        </div>
        <button
          type="button"
          onClick={generatePrompt}
          className="bg-gray-800 text-white px-4 py-2 rounded-md hover:bg-gray-700 transition-colors"
        >
          產生提示詞
        </button>
      </div>

      {prompt && (
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <h2 className="text-lg font-semibold mb-4">2. 檢閱與呼叫</h2>
          <textarea
            className="w-full h-32 border border-gray-300 rounded-md p-3 bg-gray-50 mb-4 focus:outline-none focus:ring-2 focus:ring-gray-400"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
          />
          <div className="flex gap-4 items-center flex-wrap">
            <select
              className="border border-gray-300 rounded-md px-3 py-2 bg-transparent focus:outline-none"
              value={model}
              onChange={(e) => setModel(e.target.value)}
            >
              <option value="claude-sonnet-5">Sonnet 5 ($2/$10)</option>
              <option value="claude-opus-5">Opus 5 ($5/$25)</option>
              <option value="claude-fable-5">Fable 5 ($10/$50)</option>
              <option value="claude-haiku-4-5-20251001">Haiku 4.5 ($1/$5)</option>
            </select>
            <button
              type="button"
              onClick={askClaude}
              disabled={loading}
              className="bg-orange-600 text-white px-6 py-2 rounded-md hover:bg-orange-700 transition-colors disabled:opacity-50"
            >
              {loading ? "思考中..." : !apiKey ? "送出 (示範模式)" : "送出至 Claude"}
            </button>
          </div>
        </div>
      )}

      {response && (
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <h2 className="text-lg font-semibold mb-4 text-gray-800">產出結果</h2>
          <div className="whitespace-pre-wrap text-gray-700 leading-relaxed bg-gray-50 p-4 rounded-md border border-gray-100">
            {response}
          </div>
        </div>
      )}
    </div>
  );
}

function ConnectionView() {
  const { apiKey, setApiKey } = useStore();
  const [inputKey, setInputKey] = useState(apiKey);

  const handleSave = () => {
    setApiKey(inputKey.trim());
  };

  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 max-w-xl">
      <h2 className="text-lg font-semibold mb-2">連線設定 (BYOK)</h2>
      <p className="text-sm text-gray-600 mb-4">
        您的 API Key 只會存在目前的網頁 Session 中，關閉分頁即清除。我們不會將金鑰儲存到伺服器。
      </p>

      {!apiKey && (
        <div className="mb-6 p-4 bg-orange-50 border border-orange-200 text-orange-800 rounded-md text-sm">
          <strong>目前處於示範模式：</strong>{" "}
          您無須輸入金鑰即可在「今日」分頁體驗操作流程，系統會自動返回示範資料。
        </div>
      )}

      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Anthropic API Key
          </label>
          <input
            type="password"
            className="w-full border border-gray-300 rounded-md px-3 py-2 bg-transparent focus:outline-none focus:ring-2 focus:ring-gray-400"
            placeholder="sk-ant-..."
            value={inputKey}
            onChange={(e) => setInputKey(e.target.value)}
            autoComplete="off"
          />
        </div>
        <button
          type="button"
          onClick={handleSave}
          className="bg-gray-800 text-white px-4 py-2 rounded-md hover:bg-gray-700 transition-colors"
        >
          儲存至 Session
        </button>
      </div>
    </div>
  );
}

function HistoryView() {
  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
        <h2 className="text-lg font-semibold mb-4">用量統計 (示範)</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <p className="text-sm text-gray-500">本月 Token (Input)</p>
            <p className="text-2xl font-semibold">1,204,500</p>
          </div>
          <div>
            <p className="text-sm text-gray-500">本月 Token (Output)</p>
            <p className="text-2xl font-semibold">340,200</p>
          </div>
          <div>
            <p className="text-sm text-gray-500">預估成本</p>
            <p className="text-2xl font-semibold">$ 8.45</p>
          </div>
        </div>
      </div>

      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
        <h2 className="text-lg font-semibold mb-4">已存提示詞</h2>
        <ul className="space-y-3 text-sm">
          <li className="p-3 bg-gray-50 rounded-md border border-gray-100">
            <span className="font-medium text-gray-800 block mb-1">Code Review 助手</span>
            <span className="text-gray-500">請幫我審查這段程式碼，找出效能瓶頸...</span>
          </li>
          <li className="p-3 bg-gray-50 rounded-md border border-gray-100">
            <span className="font-medium text-gray-800 block mb-1">社群貼文轉換</span>
            <span className="text-gray-500">將這段正式報告轉換為適合 LinkedIn 的貼文...</span>
          </li>
        </ul>
      </div>
    </div>
  );
}

function MoreView() {
  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
      <h2 className="text-lg font-semibold mb-4">進階應用展示</h2>
      <div className="space-y-4">
        <section>
          <h3 className="font-medium text-gray-800 mb-2">情境保真度 (Fidelity)</h3>
          <p className="text-sm text-gray-600 leading-relaxed">
            在這裡可以調整系統提示 (System Prompt) 的保真度層級，影響 Claude
            的回答嚴謹性。 (功能尚在開發中，目前僅供示意)
          </p>
        </section>

        <section>
          <h3 className="font-medium text-gray-800 mb-2">LangChain 程式碼產生</h3>
          <div className="bg-gray-800 rounded-md p-4 overflow-x-auto text-sm text-green-400 font-mono whitespace-pre">
{`const chain = prompt.pipe(model);
const result = await chain.invoke({ input });`}
          </div>
        </section>
      </div>
    </div>
  );
}
