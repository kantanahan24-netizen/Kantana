import React, { useState } from 'react';
import { User } from 'firebase/auth';
import { Transaction, FarmSettings } from '../types';
import { getCategoryById } from '../constants/categories';

interface DashboardViewProps {
  transactions: Transaction[];
  settings: FarmSettings;
  user: User | null;
  onNavigateTab: (tab: 'home' | 'history' | 'add' | 'reports') => void;
  onUpdateGoal: (newGoal: number) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  transactions,
  settings,
  user,
  onNavigateTab,
  onUpdateGoal
}) => {
  const [isEditingGoal, setIsEditingGoal] = useState(false);
  const [tempGoal, setTempGoal] = useState(settings.monthlySavingsGoal.toString());

  // Date in Thai Format
  const today = new Date();
  const thaiDateString = today.toLocaleDateString('th-TH', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  const todayIso = today.toISOString().split('T')[0];
  const currentYear = today.getFullYear();
  const currentMonth = today.getMonth();

  // Calculations
  let totalIncomeMonth = 0;
  let totalExpenseMonth = 0;
  let totalIncomeToday = 0;
  let totalExpenseToday = 0;

  transactions.forEach((t) => {
    const tDate = new Date(t.date);
    const isToday = t.date === todayIso;
    const isThisMonth =
      tDate.getFullYear() === currentYear && tDate.getMonth() === currentMonth;

    if (t.type === 'income') {
      if (isThisMonth) totalIncomeMonth += t.amount;
      if (isToday) totalIncomeToday += t.amount;
    } else {
      if (isThisMonth) totalExpenseMonth += t.amount;
      if (isToday) totalExpenseToday += t.amount;
    }
  });

  const totalToday = totalIncomeToday - totalExpenseToday;
  const netProfitMonth = totalIncomeMonth - totalExpenseMonth;

  // Monthly savings goal progress
  const goalTarget = settings.monthlySavingsGoal || 50000;
  const goalPercent = Math.min(
    100,
    Math.max(0, Math.round((netProfitMonth / (goalTarget || 1)) * 100))
  );

  // 7-day calculation for chart
  const daysOfWeek = ['อา.', 'จ.', 'อ.', 'พ.', 'พฤ.', 'ศ.', 'ส.'];
  const last7DaysData = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    const dIso = d.toISOString().split('T')[0];
    const dayLabel = daysOfWeek[d.getDay()];

    let inc = 0;
    let exp = 0;
    transactions.forEach((t) => {
      if (t.date === dIso) {
        if (t.type === 'income') inc += t.amount;
        else exp += t.amount;
      }
    });

    return { date: dIso, label: dayLabel, income: inc, expense: exp };
  });

  const maxVal = Math.max(
    ...last7DaysData.map((d) => Math.max(d.income, d.expense)),
    1000
  );

  // Top 4 Recent transactions
  const recentTransactions = transactions.slice(0, 4);

  const handleSaveGoal = (e: React.FormEvent) => {
    e.preventDefault();
    const num = parseFloat(tempGoal);
    if (!isNaN(num) && num > 0) {
      onUpdateGoal(num);
      setIsEditingGoal(false);
    }
  };

  return (
    <main className="max-w-7xl mx-auto px-4 md:px-8 py-6 md:py-8 space-y-6">
      {/* Greeting Section */}
      <section className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h2 className="text-[24px] md:text-[28px] font-bold text-[#1a1c1c] tracking-tight">
            สวัสดี,{' '}
            <span className="text-[#af101a]">
              {user ? user.displayName || user.email?.split('@')[0] : 'ผู้ดูแลระบบ'}
            </span>
          </h2>
          <p className="text-[14px] text-[#5b403d] mt-0.5">{thaiDateString}</p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => onNavigateTab('add')}
            className="flex items-center gap-2 bg-[#d32f2f] hover:bg-[#af101a] text-white px-4 py-2 rounded-full font-medium text-sm shadow-[0_3px_10px_rgba(211,47,47,0.25)] transition-all active:scale-95"
          >
            <span className="material-symbols-outlined text-[18px]">add</span>
            <span>บันทึกรายการ</span>
          </button>
        </div>
      </section>

      {/* Summary Cards (Bento Grid) */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Total Today */}
        <div className="bg-white rounded-[16px] p-5 shadow-[0_2px_8px_rgba(0,0,0,0.05)] border-l-[4px] border-[#795900] relative overflow-hidden group hover:shadow-[0_4px_14px_rgba(121,89,0,0.18)] transition-all duration-300">
          <div className="absolute -right-4 -top-4 opacity-[0.07] group-hover:scale-110 group-hover:opacity-[0.12] transition-all duration-500 pointer-events-none">
            <span className="material-symbols-outlined text-[110px] text-[#795900]">
              payments
            </span>
          </div>
          <div className="relative z-10">
            <p className="text-[14px] text-[#5b403d] font-medium mb-1">
              ยอดรวมวันนี้ (รายรับ - รายจ่าย)
            </p>
            <h3 className={`text-[28px] md:text-[32px] font-bold tracking-tight ${totalToday >= 0 ? 'text-[#1a1c1c]' : 'text-[#ba1a1a]'}`}>
              {totalToday >= 0 ? '' : '-'}฿{Math.abs(totalToday).toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </h3>
            <p className="text-[11px] text-[#795900] mt-1 font-medium flex items-center gap-1">
              <span className="material-symbols-outlined text-[14px]">calendar_today</span>
              <span>อัปเดตแบบเรียลไทม์</span>
            </p>
          </div>
        </div>

        {/* Net Profit (This Month) */}
        <div className="bg-white rounded-[16px] p-5 shadow-[0_2px_8px_rgba(0,0,0,0.05)] border-l-[4px] border-[#af101a] relative overflow-hidden group hover:shadow-[0_4px_14px_rgba(211,47,47,0.18)] transition-all duration-300">
          <div className="absolute -right-4 -top-4 opacity-[0.07] group-hover:scale-110 group-hover:opacity-[0.12] transition-all duration-500 pointer-events-none">
            <span className="material-symbols-outlined text-[110px] text-[#af101a]">
              monitoring
            </span>
          </div>
          <div className="relative z-10">
            <p className="text-[14px] text-[#5b403d] font-medium mb-1">
              กำไรสุทธิ (เดือนนี้)
            </p>
            <h3 className={`text-[28px] md:text-[32px] font-bold tracking-tight ${netProfitMonth >= 0 ? 'text-[#af101a]' : 'text-[#ba1a1a]'}`}>
              {netProfitMonth >= 0 ? '+' : '-'}฿{Math.abs(netProfitMonth).toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </h3>
            <p className="text-[11px] text-[#5b403d] mt-1">
              รายรับ ฿{totalIncomeMonth.toLocaleString()} - รายจ่าย ฿{totalExpenseMonth.toLocaleString()}
            </p>
          </div>
        </div>

        {/* Income vs Expense Monthly */}
        <div className="bg-white rounded-[16px] p-5 shadow-[0_2px_8px_rgba(0,0,0,0.05)] border-l-[4px] border-[#8f6f6c] flex flex-col justify-center">
          <p className="text-[14px] text-[#5b403d] font-medium mb-3">สรุปรายเดือน</p>
          
          <div className="flex justify-between items-center mb-2.5">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-[#daffd1] flex items-center justify-center text-[#016619]">
                <span className="material-symbols-outlined text-[18px]">arrow_downward</span>
              </div>
              <span className="text-[14px] font-medium text-[#1a1c1c]">รายรับ</span>
            </div>
            <span className="text-[16px] text-[#016619] font-bold">
              +฿{totalIncomeMonth.toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </span>
          </div>

          <div className="flex justify-between items-center">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-[#ffdad6] flex items-center justify-center text-[#ba1a1a]">
                <span className="material-symbols-outlined text-[18px]">arrow_upward</span>
              </div>
              <span className="text-[14px] font-medium text-[#1a1c1c]">รายจ่าย</span>
            </div>
            <span className="text-[16px] text-[#ba1a1a] font-bold">
              -฿{totalExpenseMonth.toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </span>
          </div>
        </div>
      </section>

      {/* Prosperity Goal Section */}
      <section className="bg-white rounded-[16px] p-4 md:p-5 shadow-[0_2px_8px_rgba(0,0,0,0.05)] flex items-center gap-4">
        <div className="w-12 h-12 rounded-full bg-[#fec330]/20 flex items-center justify-center shrink-0">
          <span className="material-symbols-outlined text-[#795900] text-[26px]">
            savings
          </span>
        </div>
        <div className="flex-grow">
          <div className="flex justify-between items-center mb-1.5">
            <div className="flex items-center gap-2">
              <span className="text-[14px] font-semibold text-[#5b403d]">
                เป้าหมายเงินเก็บเดือนนี้ (฿{goalTarget.toLocaleString()})
              </span>
              <button
                onClick={() => setIsEditingGoal(true)}
                className="text-[11px] text-[#af101a] hover:underline"
              >
                แก้ไขเป้าหมาย
              </button>
            </div>
            <span className="text-[14px] font-bold text-[#795900]">{goalPercent}%</span>
          </div>
          <div className="w-full bg-[#eeeeee] rounded-full h-2.5 overflow-hidden">
            <div
              className="bg-gradient-to-r from-[#f8bd2a] to-[#795900] h-full rounded-full transition-all duration-500"
              style={{ width: `${goalPercent}%` }}
            ></div>
          </div>
        </div>
      </section>

      {/* Goal Edit Modal */}
      {isEditingGoal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl p-6 w-full max-w-sm shadow-xl">
            <h3 className="text-lg font-bold text-[#1a1c1c] mb-2">ตั้งเป้าหมายเงินเก็บประจำเดือน</h3>
            <p className="text-xs text-[#5b403d] mb-4">
              กำหนดเป้าหมายกำไรสุทธิสำหรับฟาร์มไก่นำโชค
            </p>
            <form onSubmit={handleSaveGoal} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#5b403d] mb-1">
                  จำนวนเงินเป้าหมาย (บาท)
                </label>
                <input
                  type="number"
                  value={tempGoal}
                  onChange={(e) => setTempGoal(e.target.value)}
                  className="w-full px-3 py-2 border border-[#8f6f6c] rounded-lg focus:outline-none focus:border-[#af101a]"
                  placeholder="50000"
                  required
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsEditingGoal(false)}
                  className="px-4 py-2 rounded-lg text-sm text-[#5b403d] hover:bg-[#f3f3f3]"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg text-sm bg-[#af101a] text-white hover:bg-[#d32f2f]"
                >
                  บันทึก
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 7-Day Trend Chart */}
      <section className="bg-white rounded-[16px] p-5 shadow-[0_2px_8px_rgba(0,0,0,0.05)]">
        <div className="flex justify-between items-center mb-4">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[#af101a]">bar_chart</span>
            <h3 className="text-[17px] font-bold text-[#1a1c1c]">สรุปราย 7 วันล่าสุด</h3>
          </div>
          <div className="flex items-center gap-4 text-xs font-medium text-[#5b403d]">
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-xs bg-[#016619]"></span>
              <span>รายรับ</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-xs bg-[#d32f2f]"></span>
              <span>รายจ่าย</span>
            </div>
          </div>
        </div>

        {/* Chart Bars */}
        <div className="h-44 flex items-end justify-between gap-2 pt-4 relative border-b border-[#e2e2e2]">
          {/* Grid lines */}
          <div className="absolute inset-0 flex flex-col justify-between pointer-events-none opacity-20">
            <div className="border-b border-[#5b403d] w-full"></div>
            <div className="border-b border-[#5b403d] w-full"></div>
            <div className="border-b border-[#5b403d] w-full"></div>
          </div>

          {last7DaysData.map((d, index) => {
            const incHeight = maxVal > 0 ? (d.income / maxVal) * 100 : 0;
            const expHeight = maxVal > 0 ? (d.expense / maxVal) * 100 : 0;

            return (
              <div key={index} className="flex-1 flex flex-col items-center h-full justify-end group z-10">
                <div className="w-full flex justify-center items-end gap-1 h-[85%]">
                  {/* Income bar */}
                  <div
                    style={{ height: `${Math.max(incHeight, d.income > 0 ? 4 : 0)}%` }}
                    title={`รายรับ: ฿${d.income.toLocaleString()}`}
                    className="w-full max-w-[14px] bg-[#016619] rounded-t-xs transition-all duration-300 hover:brightness-110 cursor-pointer"
                  ></div>
                  {/* Expense bar */}
                  <div
                    style={{ height: `${Math.max(expHeight, d.expense > 0 ? 4 : 0)}%` }}
                    title={`รายจ่าย: ฿${d.expense.toLocaleString()}`}
                    className="w-full max-w-[14px] bg-[#d32f2f] rounded-t-xs transition-all duration-300 hover:brightness-110 cursor-pointer"
                  ></div>
                </div>
                <span className="text-[12px] text-[#5b403d] font-medium mt-2">
                  {d.label}
                </span>
              </div>
            );
          })}
        </div>
      </section>

      {/* Recent Transactions */}
      <section>
        <div className="flex justify-between items-center mb-3">
          <h3 className="text-[18px] font-bold text-[#1a1c1c]">รายการล่าสุด</h3>
          <button
            onClick={() => onNavigateTab('history')}
            className="text-[13px] font-semibold text-[#af101a] hover:underline flex items-center gap-0.5"
          >
            ดูทั้งหมด
            <span className="material-symbols-outlined text-[16px]">chevron_right</span>
          </button>
        </div>

        <div className="bg-white rounded-[16px] shadow-[0_2px_8px_rgba(0,0,0,0.05)] overflow-hidden divide-y divide-[#e2e2e2]">
          {recentTransactions.length === 0 ? (
            <div className="p-8 text-center text-[#5b403d]">
              <span className="material-symbols-outlined text-4xl text-[#8f6f6c] mb-2">
                receipt_long
              </span>
              <p className="text-sm font-medium">ยังไม่มีรายการธุรกรรมในระบบ</p>
              <button
                onClick={() => onNavigateTab('add')}
                className="mt-3 text-xs bg-[#fec330] text-[#261a00] font-semibold px-4 py-1.5 rounded-full"
              >
                + เพิ่มรายการแรก
              </button>
            </div>
          ) : (
            recentTransactions.map((t) => {
              const cat = getCategoryById(t.category);
              const isIncome = t.type === 'income';
              const displayDate = new Date(t.date).toLocaleDateString('th-TH', {
                day: 'numeric',
                month: 'numeric',
                year: 'numeric'
              });

              return (
                <div
                  key={t.id}
                  onClick={() => onNavigateTab('history')}
                  className="px-4 py-3.5 flex items-center justify-between hover:bg-[#f3f3f3]/60 transition-colors cursor-pointer group"
                >
                  <div className="flex items-center gap-3.5">
                    <div
                      className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${
                        isIncome ? 'bg-[#daffd1]/70 text-[#016619]' : 'bg-[#ffdad6]/70 text-[#ba1a1a]'
                      }`}
                    >
                      <span className="material-symbols-outlined icon-fill text-[22px]">
                        {cat.icon}
                      </span>
                    </div>
                    <div>
                      <p className="text-[15px] font-semibold text-[#1a1c1c] group-hover:text-[#af101a] transition-colors">
                        {t.categoryName || cat.name}
                      </p>
                      <p className="text-[12px] text-[#5b403d] flex items-center gap-1.5">
                        <span>{displayDate}</span>
                        {t.note && <span>• {t.note}</span>}
                      </p>
                    </div>
                  </div>

                  <div className="text-right">
                    <span
                      className={`inline-block font-bold text-[15px] px-2.5 py-1 rounded-md ${
                        isIncome
                          ? 'text-[#016619] bg-[#daffd1]/50'
                          : 'text-[#ba1a1a] bg-[#ffdad6]/50'
                      }`}
                    >
                      {isIncome ? `+฿${t.amount.toLocaleString()}` : `-฿${t.amount.toLocaleString()}`}
                    </span>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </section>
    </main>
  );
};
