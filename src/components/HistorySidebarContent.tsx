"use client"

import React from 'react';
import { HistoryItem, getHistory, deleteHistoryItem } from '@/lib/history';
import { SidebarGroup, SidebarGroupLabel, SidebarMenu, SidebarMenuItem, SidebarMenuButton, SidebarMenuAction } from '@/components/ui/sidebar';
import { Trash2, MessageSquare, Clock } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

interface HistorySidebarContentProps {
  onSelectItem: (item: HistoryItem) => void;
  selectedId?: string;
}

export function HistorySidebarContent({ onSelectItem, selectedId }: HistorySidebarContentProps) {
  const [history, setHistory] = React.useState<HistoryItem[]>([]);

  const loadHistory = React.useCallback(() => {
    setHistory(getHistory());
  }, []);

  React.useEffect(() => {
    loadHistory();
    // Listen for storage changes in other tabs
    window.addEventListener('storage', loadHistory);
    // Custom event for same-tab updates
    window.addEventListener('history-updated', loadHistory);
    return () => {
      window.removeEventListener('storage', loadHistory);
      window.removeEventListener('history-updated', loadHistory);
    };
  }, [loadHistory]);

  const handleDelete = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    deleteHistoryItem(id);
    loadHistory();
  };

  return (
    <SidebarGroup>
      <SidebarGroupLabel className="px-4 py-6 text-sm font-semibold uppercase tracking-wider text-muted-foreground">
        Recent Solutions
      </SidebarGroupLabel>
      <div className="px-2 pb-4">
        {history.length === 0 ? (
          <div className="px-4 py-8 text-center text-sm text-muted-foreground flex flex-col items-center gap-2">
            <Clock className="w-8 h-8 opacity-20" />
            <p>Your history will appear here</p>
          </div>
        ) : (
          <SidebarMenu>
            {history.map((item) => (
              <SidebarMenuItem key={item.id}>
                <SidebarMenuButton
                  isActive={selectedId === item.id}
                  onClick={() => onSelectItem(item)}
                  className="h-auto py-3 px-4 transition-all hover:bg-sidebar-accent group"
                >
                  <div className="flex flex-col gap-1 w-full overflow-hidden">
                    <div className="flex items-center gap-2">
                      <MessageSquare className="w-3.5 h-3.5 shrink-0 text-primary" />
                      <span className="font-medium truncate text-sm">
                        {item.question.slice(0, 40)}{item.question.length > 40 ? '...' : ''}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-[10px] text-muted-foreground">
                      <span>{item.outputLanguage} Solution</span>
                      <span>{formatDistanceToNow(item.timestamp, { addSuffix: true })}</span>
                    </div>
                  </div>
                </SidebarMenuButton>
                <SidebarMenuAction
                  onClick={(e) => handleDelete(e, item.id)}
                  className="opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <Trash2 className="w-4 h-4 text-destructive" />
                </SidebarMenuAction>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        )}
      </div>
    </SidebarGroup>
  );
}