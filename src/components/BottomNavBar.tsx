import React from 'react';

interface BottomNavBarProps {
  currentTab: 'home' | 'history' | 'add' | 'reports';
  onSelectTab: (tab: 'home' | 'history' | 'add' | 'reports') => void;
}

export const BottomNavBar: React.FC<BottomNavBarProps> = ({
  currentTab,
  onSelectTab
}) => {
  return (
    <nav className="fixed bottom-0 left-0 w-full z-50 flex justify-around items-center px-3 py-2.5 bg-[#f9f9f9]/95 backdrop-blur-lg border-t border-[#e4beba]/40 shadow-[0_-2px_12px_rgba(0,0,0,0.06)] rounded-t-2xl md:hidden">
      {/* Home Tab */}
      <button
        onClick={() => onSelectTab('home')}
        className={`flex flex-col items-center justify-center transition-transform duration-150 active:scale-90 ${
          currentTab === 'home'
            ? 'bg-[#fec330] text-[#261a00] rounded-full px-5 py-1.5 shadow-sm scale-95'
            : 'text-[#5b403d] hover:bg-[#eeeeee] px-3 py-1 rounded-xl'
        }`}
      >
        <span className={`material-symbols-outlined text-[24px] ${currentTab === 'home' ? 'icon-fill' : ''}`}>
          home
        </span>
        <span className="text-[12px] font-medium mt-0.5">หน้าหลัก</span>
      </button>

      {/* History / List Tab */}
      <button
        onClick={() => onSelectTab('history')}
        className={`flex flex-col items-center justify-center transition-transform duration-150 active:scale-90 ${
          currentTab === 'history'
            ? 'bg-[#fec330] text-[#261a00] rounded-full px-5 py-1.5 shadow-sm scale-95'
            : 'text-[#5b403d] hover:bg-[#eeeeee] px-3 py-1 rounded-xl'
        }`}
      >
        <span className={`material-symbols-outlined text-[24px] ${currentTab === 'history' ? 'icon-fill' : ''}`}>
          list_alt
        </span>
        <span className="text-[12px] font-medium mt-0.5">รายการ</span>
      </button>

      {/* Add Tab */}
      <button
        onClick={() => onSelectTab('add')}
        className={`flex flex-col items-center justify-center transition-transform duration-150 active:scale-90 ${
          currentTab === 'add'
            ? 'bg-[#fec330] text-[#261a00] rounded-full px-5 py-1.5 shadow-sm scale-95'
            : 'text-[#5b403d] hover:bg-[#eeeeee] px-3 py-1 rounded-xl'
        }`}
      >
        <span className={`material-symbols-outlined text-[24px] ${currentTab === 'add' ? 'icon-fill' : ''}`}>
          add_circle
        </span>
        <span className="text-[12px] font-medium mt-0.5">เพิ่ม</span>
      </button>

      {/* Reports Tab */}
      <button
        onClick={() => onSelectTab('reports')}
        className={`flex flex-col items-center justify-center transition-transform duration-150 active:scale-90 ${
          currentTab === 'reports'
            ? 'bg-[#fec330] text-[#261a00] rounded-full px-5 py-1.5 shadow-sm scale-95'
            : 'text-[#5b403d] hover:bg-[#eeeeee] px-3 py-1 rounded-xl'
        }`}
      >
        <span className={`material-symbols-outlined text-[24px] ${currentTab === 'reports' ? 'icon-fill' : ''}`}>
          leaderboard
        </span>
        <span className="text-[12px] font-medium mt-0.5">รายงาน</span>
      </button>
    </nav>
  );
};
