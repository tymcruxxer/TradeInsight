import React from 'react';
import { useLocation } from 'react-router-dom';
import { Bell } from 'lucide-react';

const pageTitles: Record<string, { title: string; description: string }> = {
  '/dashboard': { title: 'Dashboard', description: 'Overview of your trading performance' },
  '/trades': { title: 'Trade History', description: 'All your recorded trades' },
  '/analytics': { title: 'Analytics', description: 'In-depth performance analysis' },
  '/settings': { title: 'Settings', description: 'Account and configuration' },
  '/connect-account': { title: 'Connect Account', description: 'Link your Deriv trading account' },
};

export function Navbar() {
  const location = useLocation();
  const page = pageTitles[location.pathname] || { title: 'TradeInsight', description: '' };

  return (
    <header className="h-16 flex items-center justify-between px-6 bg-white dark:bg-zinc-950 border-b border-zinc-200 dark:border-zinc-800 sticky top-0 z-30">
      <div>
        <h1 className="text-[15px] font-semibold text-zinc-900 dark:text-white">{page.title}</h1>
        <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">{page.description}</p>
      </div>
      <div className="flex items-center gap-3">
        <button className="w-9 h-9 rounded-xl flex items-center justify-center text-zinc-500 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-all">
          <Bell className="w-4.5 h-4.5 w-[18px] h-[18px]" />
        </button>
        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center">
          <span className="text-xs font-bold text-white">T</span>
        </div>
      </div>
    </header>
  );
}
