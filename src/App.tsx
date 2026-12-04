/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { LoginView } from './components/LoginView';
import { ShowcasePanel } from './components/ShowcasePanel';

export default function App() {
  const [isDark, setIsDark] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    const saved = window.localStorage.getItem('alder-theme');
    if (saved === 'dark') return true;
    if (saved === 'light') return false;
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false;
  });

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
      window.localStorage.setItem('alder-theme', 'dark');
    } else {
      root.classList.remove('dark');
      window.localStorage.setItem('alder-theme', 'light');
    }
  }, [isDark]);

  return (
    <div
      id="top"
      className="min-h-screen w-full bg-slate-50 text-slate-900 transition-colors duration-150 dark:bg-slate-950 dark:text-slate-100"
    >
      <div className="mx-auto grid min-h-screen w-full max-w-[1600px] grid-cols-1 items-stretch lg:grid-cols-12">
        <div className="lg:col-span-6 xl:col-span-5">
          <LoginView isDark={isDark} onToggleTheme={() => setIsDark((prev) => !prev)} />
        </div>
        <div className="hidden lg:col-span-6 lg:block lg:p-4 xl:col-span-7">
          <ShowcasePanel />
        </div>
      </div>
    </div>
  );
}
