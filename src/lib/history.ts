export type HistoryItem = {
  id: string;
  question: string;
  solution: string;
  inputLanguage: string;
  outputLanguage: string;
  timestamp: number;
};

const HISTORY_KEY = 'pathshala_history';

export function saveToHistory(item: Omit<HistoryItem, 'id' | 'timestamp'>) {
  if (typeof window === 'undefined') return;
  
  const history = getHistory();
  const newItem: HistoryItem = {
    ...item,
    id: crypto.randomUUID(),
    timestamp: Date.now(),
  };
  
  const updatedHistory = [newItem, ...history].slice(0, 20); // Keep last 20
  localStorage.setItem(HISTORY_KEY, JSON.stringify(updatedHistory));
  return newItem;
}

export function getHistory(): HistoryItem[] {
  if (typeof window === 'undefined') return [];
  const stored = localStorage.getItem(HISTORY_KEY);
  if (!stored) return [];
  try {
    return JSON.parse(stored);
  } catch {
    return [];
  }
}

export function deleteHistoryItem(id: string) {
  if (typeof window === 'undefined') return;
  const history = getHistory();
  const updatedHistory = history.filter(item => item.id !== id);
  localStorage.setItem(HISTORY_KEY, JSON.stringify(updatedHistory));
}