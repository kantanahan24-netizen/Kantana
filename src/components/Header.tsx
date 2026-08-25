import React from 'react';
import { User } from 'firebase/auth';

interface HeaderProps {
  currentTab: 'home' | 'history' | 'add' | 'reports';
  onSelectTab: (tab: 'home' | 'history' | 'add' | 'reports') => void;
  user: User | null;
  onOpenAuth: () => void;
  isFirebaseSyncing?: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  currentTab,
  onSelectTab,
  user,
  onOpenAuth,
  isFirebaseSyncing = false
}) => {
  const fallbackAvatar =
    'https://lh3.googleusercontent.com/aida-public/AB6AXuD5HLhGDkqQEFMo_DIFQmKQ600v6O_y1-E0RlepSQwr8Vn_xim7uEyf7l6viNHTLTdTojeiUZQ1VhaTcutiW5XUumFGgbo2_u7B96JhDjPbcfXmaBzTPMOTB-7LE7iuDJ7LGil427C6gE2OgtjZ8053d-95syJzFsxivWt49xY2K9roLA26jx7u9QXSCRo04HJPfpyH6kkFdEV7WMlcp3zee5KrlyVbnujaVFUZr84RD-I4xur0hZOE';

  return (
    <header className="sticky top-0 z-40 w-full bg-[#f9f9f9]/95 backdrop-blur-md border-b border-[#e2e2e2] shadow-sm transition-all duration-200">
      <div className="max-w-7xl mx-auto px-4 md:px-8 h-16 flex items-center justify-between">
        {/* Brand & Logo */}
        <div
          onClick={() => onSelectTab('home')}
          className="flex items-center gap-2.5 cursor-pointer select-none group"
        >
          <div className="w-10 h-10 rounded-xl bg-[#af101a]/10 flex items-center justify-center text-[#af101a] group-hover:scale-105 transition-transform duration-200">
            <span className="material-symbols-outlined icon-fill text-[24px]">
              account_balance_wallet
            </span>
          </div>
          <div>
            <h1 className="text-[19px] md:text-[22px] font-bold text-[#af101a] tracking-tight leading-tight">
              บริษัท ไก่นำโชค จำกัด
            </h1>
            <div className="flex items-center gap-1.5 text-[11px] text-[#795900] font-medium">
              <span className={`inline-block w-2 h-2 rounded-full ${isFirebaseSyncing ? 'bg-amber-500 animate-pulse' : 'bg-emerald-500'}`}></span>
              <span>Firebase: Kaikai-Server</span>
            </div>
          </div>
        </div>

        {/* Desktop Navigation Links */}
        <nav className="hidden md:flex items-center gap-1">
          <button
            onClick={() => onSelectTab('home')}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
              currentTab === 'home'
                ? 'bg-[#fec330] text-[#261a00] shadow-sm font-semibold'
                : 'text-[#5b403d] hover:bg-[#e2e2e2]/60'
            }`}
          >
            <span className={`material-symbols-outlined text-[20px] ${currentTab === 'home' ? 'icon-fill' : ''}`}>
              home
            </span>
            หน้าหลัก
          </button>

          <button
            onClick={() => onSelectTab('history')}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
              currentTab === 'history'
                ? 'bg-[#fec330] text-[#261a00] shadow-sm font-semibold'
                : 'text-[#5b403d] hover:bg-[#e2e2e2]/60'
            }`}
          >
            <span className={`material-symbols-outlined text-[20px] ${currentTab === 'history' ? 'icon-fill' : ''}`}>
              list_alt
            </span>
            รายการ
          </button>

          <button
            onClick={() => onSelectTab('add')}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
              currentTab === 'add'
                ? 'bg-[#fec330] text-[#261a00] shadow-sm font-semibold'
                : 'text-[#5b403d] hover:bg-[#e2e2e2]/60'
            }`}
          >
            <span className={`material-symbols-outlined text-[20px] ${currentTab === 'add' ? 'icon-fill' : ''}`}>
              add_circle
            </span>
            เพิ่ม
          </button>

          <button
            onClick={() => onSelectTab('reports')}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
              currentTab === 'reports'
                ? 'bg-[#fec330] text-[#261a00] shadow-sm font-semibold'
                : 'text-[#5b403d] hover:bg-[#e2e2e2]/60'
            }`}
          >
            <span className={`material-symbols-outlined text-[20px] ${currentTab === 'reports' ? 'icon-fill' : ''}`}>
              leaderboard
            </span>
            รายงาน
          </button>
        </nav>

        {/* User Account / Google Sign-in */}
        <div className="flex items-center gap-3">
          <button
            onClick={onOpenAuth}
            className="flex items-center gap-2.5 pl-2 pr-3 py-1.5 rounded-full bg-white hover:bg-[#f3f3f3] border border-[#e4beba]/60 shadow-[0_1px_4px_rgba(0,0,0,0.05)] active:scale-95 transition-all"
            title={user ? `เข้าสู่ระบบโดย ${user.email}` : 'เข้าสู่ระบบด้วย Google'}
          >
            <div className="w-8 h-8 rounded-full overflow-hidden border border-[#d32f2f]/30 bg-[#ffdad6]/40 shrink-0">
              <img
                src={user?.photoURL || fallbackAvatar}
                alt={user?.displayName || 'User Profile'}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="text-left hidden sm:block">
              <p className="text-[12px] font-semibold text-[#1a1c1c] leading-tight truncate max-w-[120px]">
                {user ? user.displayName || user.email?.split('@')[0] : 'เข้าสู่ระบบ Gmail'}
              </p>
              <p className="text-[10px] text-[#5b403d] leading-none">
                {user ? 'เชื่อมต่อแล้ว' : 'Google Account'}
              </p>
            </div>
            <span className="material-symbols-outlined text-[18px] text-[#af101a]">
              {user ? 'verified_user' : 'login'}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
};
