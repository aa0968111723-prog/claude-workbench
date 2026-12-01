import { create } from "zustand";

const STORAGE_KEY = "claude_api_key";

function readSessionKey(): string {
  if (typeof sessionStorage === "undefined") return "";
  return sessionStorage.getItem(STORAGE_KEY) || "";
}

function writeSessionKey(key: string): void {
  if (typeof sessionStorage === "undefined") return;
  if (key) {
    sessionStorage.setItem(STORAGE_KEY, key);
  } else {
    sessionStorage.removeItem(STORAGE_KEY);
  }
}

interface AppState {
  apiKey: string;
  setApiKey: (key: string) => void;
  activeTab: "today" | "connection" | "history" | "more";
  setActiveTab: (tab: AppState["activeTab"]) => void;
}

export const useStore = create<AppState>((set) => ({
  apiKey: readSessionKey(),
  setApiKey: (key: string) => {
    writeSessionKey(key);
    set({ apiKey: key });
  },
  activeTab: "today",
  setActiveTab: (tab) => set({ activeTab: tab }),
}));
