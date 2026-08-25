import React, { useState, useMemo } from 'react';
import { Transaction, FarmSettings } from '../types';
import { getCategoryById } from '../constants/categories';

interface ReportsViewProps {
  transactions: Transaction[];
  settings: FarmSettings;
}

export const ReportsView: React.FC<ReportsViewProps> = ({
  transactions,
  settings
}) => {
  const [selectedYearView, setSelectedYearView] = useState<'thisYear' | 'lastYear'>('thisYear');

  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth();

  // Filter transactions for this month
  const thisMonthTransactions = useMemo(() => {
    return transactions.filter((t) => {
      if (!t.date) return false;
      const d = new Date(t.date);
      return d.getFullYear() === currentYear && d.getMonth() === currentMonth;
    });
  }, [transactions, currentYear, currentMonth]);

  // Filter transactions for last month for comparative %
  const lastMonthTransactions = useMemo(() => {
    const lastMonthDate = new Date(currentYear, currentMonth - 1, 1);
    const targetY = lastMonthDate.getFullYear();
    const targetM = lastMonthDate.getMonth();

    return transactions.filter((t) => {
      if (!t.date) return false;
      const d = new Date(t.date);
      return d.getFullYear() === targetY && d.getMonth() === targetM;
    });
  }, [transactions, currentYear, currentMonth]);

  // Totals for this month
  const thisMonthStats = useMemo(() => {
    let income = 0;
    let expense = 0;
    thisMonthTransactions.forEach((t) => {
      if (t.type === 'income') income += t.amount;
      else expense += t.amount;
    });
    return {
      income,
      expense,
      profit: income - expense
    };
  }, [thisMonthTransactions]);

  // Totals for last month
  const lastMonthStats = useMemo(() => {
    let income = 0;
    let expense = 0;
    lastMonthTransactions.forEach((t) => {
      if (t.type === 'income') income += t.amount;
      else expense += t.amount;
    });
    return { income, expense };
  }, [lastMonthTransactions]);

  // Percentage diffs
  const incomeDiffPercent = useMemo(() => {
    if (lastMonthStats.income === 0) return thisMonthStats.income > 0 ? 100 : 0;
    return Math.round(
      ((thisMonthStats.income - lastMonthStats.income) / lastMonthStats.income) * 100
    );
  }, [thisMonthStats.income, lastMonthStats.income]);

  const expenseDiffPercent = useMemo(() => {
    if (lastMonthStats.expense === 0) return thisMonthStats.expense > 0 ? 100 : 0;
    return Math.round(
      ((thisMonthStats.expense - lastMonthStats.expense) / lastMonthStats.expense) * 100
    );
  }, [thisMonthStats.expense, lastMonthStats.expense]);

  // Savings goal progress
  const goalTarget = settings.monthlySavingsGoal || 50000;
  const goalProgressPercent = Math.min(
    100,
    Math.max(0, Math.round((thisMonthStats.profit / (goalTarget || 1)) * 100))
  );

  // Expense breakdown by category
  const expenseByCategory = useMemo(() => {
    const map: { [catId: string]: { name: string; amount: number; color: string } } = {};
    const catColors = ['#d32f2f', '#f8bd2a', '#016619', '#8f6f6c', '#795900', '#5b403d'];

    thisMonthTransactions
      .filter((t) => t.type === 'expense')
      .forEach((t) => {
        const cat = getCategoryById(t.category);
        if (!map[t.category]) {
          map[t.category] = {
            name: t.categoryName || cat.name,
            amount: 0,
            color: catColors[Object.keys(map).length % catColors.length]
          };
        }
        map[t.category].amount += t.amount;
      });

    const total = thisMonthStats.expense || 1;
    const sorted = Object.values(map).sort((a, b) => b.amount - a.amount);

    return sorted.map((item) => ({
      ...item,
      percentage: Math.round((item.amount / total) * 100)
    }));
  }, [thisMonthTransactions, thisMonthStats.expense]);

  // Conic gradient string for Donut chart
  const donutConicStyle = useMemo(() => {
    if (expenseByCategory.length === 0) {
      return { background: '#e2e2e2' };
    }
    let currentDeg = 0;
    const parts = expenseByCategory.map((item) => {
      const startDeg = currentDeg;
      const span = (item.percentage / 100) * 360;
      currentDeg += span;
      return `${item.color} ${startDeg}deg ${currentDeg}deg`;
    });
    return {
      background: `conic-gradient(${parts.join(', ')})`
    };
  }, [expenseByCategory]);

  // Monthly 12-month comparison bar chart data
  const thaiMonths = [
    'ม.ค.',
    'ก.พ.',
    'มี.ค.',
    'เม.ย.',
    'พ.ค.',
    'มิ.ย.',
    'ก.ค.',
    'ส.ค.',
    'ก.ย.',
    'ต.ค.',
    'พ.ย.',
    'ธ.ค.'
  ];

  const targetYear = selectedYearView === 'thisYear' ? currentYear : currentYear - 1;

  const monthlyChartData = useMemo(() => {
    return thaiMonths.map((mName, mIdx) => {
      let inc = 0;
      let exp = 0;
      transactions.forEach((t) => {
        if (t.date) {
          const d = new Date(t.date);
          if (d.getFullYear() === targetYear && d.getMonth() === mIdx) {
            if (t.type === 'income') inc += t.amount;
            else exp += t.amount;
          }
        }
      });
      return { month: mName, income: inc, expense: exp };
    });
  }, [transactions, targetYear]);

  const maxMonthValue = Math.max(
    ...monthlyChartData.map((m) => Math.max(m.income, m.expense)),
    50000
  );

  // Top 5 Highest Expenses this month
  const topExpenses = useMemo(() => {
    return [...thisMonthTransactions]
      .filter((t) => t.type === 'expense')
      .sort((a, b) => b.amount - a.amount)
      .slice(0, 5);
  }, [thisMonthTransactions]);

  // 7-day trend
  const daysOfWeek = ['อา.', 'จ.', 'อ.', 'พ.', 'พฤ.', 'ศ.', 'ส.'];
  const last7Days = Array.from({ length: 7 }, (_, i) => {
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

  const max7Day = Math.max(...last7Days.map((d) => Math.max(d.income, d.expense)), 1000);

  return (
    <main className="max-w-7xl mx-auto px-4 md:px-8 py-6 md:py-8 space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-[24px] md:text-[28px] font-bold text-[#1a1c1c] tracking-tight">
          สถิติและรายงาน
        </h2>
        <p className="text-[14px] text-[#5b403d]">ภาพรวมค่าใช้จ่ายและรายรับประจำเดือนนี้</p>
      </div>

      {/* Top 3 KPI Cards */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Total Expense KPI */}
        <div className="bg-white rounded-[16px] p-5 shadow-[0_2px_8px_rgba(0,0,0,0.05)] border-l-[4px] border-[#af101a]">
          <div className="flex justify-between items-start">
            <div>
              <span className="text-xs font-semibold text-[#5b403d] uppercase tracking-wider">
                ค่าใช้จ่ายรวม (เดือนนี้)
              </span>
              <div className="text-2xl md:text-3xl font-bold mt-2 text-[#af101a]">
                ฿ {thisMonthStats.expense.toLocaleString()}
              </div>
            </div>
            <div className="w-10 h-10 rounded-xl bg-[#ffdad6]/70 flex items-center justify-center text-[#af101a]">
              <span className="material-symbols-outlined icon-fill">trending_down</span>
            </div>
          </div>
          <div className="mt-4 flex items-center gap-2">
            <span className="bg-[#ffdad6] text-[#93000a] px-2 py-0.5 rounded-md text-xs font-bold flex items-center gap-0.5">
              <span className="material-symbols-outlined text-[14px]">
                {expenseDiffPercent >= 0 ? 'arrow_upward' : 'arrow_downward'}
              </span>{' '}
              {Math.abs(expenseDiffPercent)}%
            </span>
            <span className="text-xs text-[#5b403d]">เทียบกับเดือนที่แล้ว</span>
          </div>
        </div>

        {/* Total Income KPI */}
        <div className="bg-white rounded-[16px] p-5 shadow-[0_2px_8px_rgba(0,0,0,0.05)] border-l-[4px] border-[#016619]">
          <div className="flex justify-between items-start">
            <div>
              <span className="text-xs font-semibold text-[#5b403d] uppercase tracking-wider">
                รายรับรวม (เดือนนี้)
              </span>
              <div className="text-2xl md:text-3xl font-bold mt-2 text-[#016619]">
                ฿ {thisMonthStats.income.toLocaleString()}
              </div>
            </div>
            <div className="w-10 h-10 rounded-xl bg-[#daffd1] flex items-center justify-center text-[#016619]">
              <span className="material-symbols-outlined icon-fill">trending_up</span>
            </div>
          </div>
          <div className="mt-4 flex items-center gap-2">
            <span className="bg-[#daffd1] text-[#005312] px-2 py-0.5 rounded-md text-xs font-bold flex items-center gap-0.5">
              <span className="material-symbols-outlined text-[14px]">
                {incomeDiffPercent >= 0 ? 'arrow_upward' : 'arrow_downward'}
              </span>{' '}
              {Math.abs(incomeDiffPercent)}%
            </span>
            <span className="text-xs text-[#5b403d]">เทียบกับเดือนที่แล้ว</span>
          </div>
        </div>

        {/* Net Profit KPI */}
        <div className="bg-white rounded-[16px] p-5 shadow-[0_2px_8px_rgba(0,0,0,0.05)] border-l-[4px] border-[#f8bd2a]">
          <div className="flex justify-between items-start">
            <div>
              <span className="text-xs font-semibold text-[#5b403d] uppercase tracking-wider">
                กำไรสุทธิ
              </span>
              <div className="text-2xl md:text-3xl font-bold mt-2 text-[#5c4300]">
                ฿ {thisMonthStats.profit.toLocaleString()}
              </div>
            </div>
            <div className="w-10 h-10 rounded-xl bg-[#fec330]/30 flex items-center justify-center text-[#5c4300]">
              <span className="material-symbols-outlined icon-fill">savings</span>
            </div>
          </div>
          <div className="mt-4">
            <div className="flex justify-between mb-1 text-xs">
              <span className="text-[#5b403d]">เป้าหมายรายเดือน</span>
              <span className="font-bold text-[#795900]">{goalProgressPercent}%</span>
            </div>
            <div className="w-full bg-[#eeeeee] rounded-full h-2">
              <div
                className="bg-[#f8bd2a] h-2 rounded-full transition-all duration-500"
                style={{ width: `${goalProgressPercent}%` }}
              ></div>
            </div>
          </div>
        </div>
      </section>

      {/* Bento Grid: Charts */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Pie / Donut Chart: Expense Breakdown */}
        <div className="bg-white rounded-[16px] p-5 shadow-[0_2px_8px_rgba(0,0,0,0.05)] flex flex-col">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-[17px] font-bold text-[#1a1c1c]">สัดส่วนค่าใช้จ่าย</h3>
            <span className="text-xs font-medium text-[#795900]">เดือนนี้</span>
          </div>

          <div className="flex-grow flex flex-col items-center justify-center py-2">
            {/* Donut Circle */}
            <div
              className="w-44 h-44 rounded-full relative mb-5 shadow-xs flex items-center justify-center transition-all"
              style={donutConicStyle}
            >
              <div className="w-28 h-28 bg-white rounded-full flex flex-col items-center justify-center shadow-inner">
                <span className="text-[11px] text-[#5b403d]">รวมจ่าย</span>
                <span className="text-[16px] font-bold text-[#1a1c1c]">
                  ฿{Math.round(thisMonthStats.expense / 1000)}k
                </span>
              </div>
            </div>

            {/* Category breakdown rows */}
            <div className="w-full space-y-2.5">
              {expenseByCategory.length === 0 ? (
                <p className="text-center text-xs text-[#5b403d] py-2">ยังไม่มีรายการค่าใช้จ่ายเดือนนี้</p>
              ) : (
                expenseByCategory.map((c, i) => (
                  <div key={i} className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className="w-3 h-3 rounded-full shrink-0"
                        style={{ backgroundColor: c.color }}
                      ></span>
                      <span className="text-[#1a1c1c] font-medium truncate">
                        {c.name} ({c.percentage}%)
                      </span>
                    </div>
                    <span className="font-bold text-[#1a1c1c] shrink-0 ml-2">
                      ฿ {c.amount.toLocaleString()}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Monthly Comparison Bar Chart */}
        <div className="bg-white rounded-[16px] p-5 shadow-[0_2px_8px_rgba(0,0,0,0.05)] lg:col-span-2 flex flex-col min-h-[380px]">
          <div className="flex flex-wrap justify-between items-center gap-2 mb-4">
            <h3 className="text-[17px] font-bold text-[#1a1c1c]">เปรียบเทียบรายเดือน</h3>
            <div className="flex gap-1 bg-[#f3f3f3] p-1 rounded-lg">
              <button
                onClick={() => setSelectedYearView('thisYear')}
                className={`px-3 py-1 rounded-md text-xs font-semibold transition-all ${
                  selectedYearView === 'thisYear'
                    ? 'bg-white text-[#af101a] shadow-xs'
                    : 'text-[#5b403d] hover:text-[#1a1c1c]'
                }`}
              >
                ปีนี้ ({currentYear + 543})
              </button>
              <button
                onClick={() => setSelectedYearView('lastYear')}
                className={`px-3 py-1 rounded-md text-xs font-semibold transition-all ${
                  selectedYearView === 'lastYear'
                    ? 'bg-white text-[#af101a] shadow-xs'
                    : 'text-[#5b403d] hover:text-[#1a1c1c]'
                }`}
              >
                ปีที่แล้ว ({currentYear + 542})
              </button>
            </div>
          </div>

          <div className="flex justify-end gap-4 mb-2 text-xs font-medium text-[#5b403d]">
            <div className="flex items-center gap-1.5">
              <div className="w-3 h-3 rounded-xs bg-[#016619]"></div>
              <span>รายรับ</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-3 h-3 rounded-xs bg-[#af101a]"></div>
              <span>ค่าใช้จ่าย</span>
            </div>
          </div>

          {/* Bar Chart Container */}
          <div className="flex-grow flex items-end justify-between gap-1 pt-6 pb-2 border-b border-[#e2e2e2] relative">
            {/* Grid lines */}
            <div className="absolute inset-0 flex flex-col justify-between pointer-events-none opacity-20">
              <div className="border-b border-[#5b403d] w-full"></div>
              <div className="border-b border-[#5b403d] w-full"></div>
              <div className="border-b border-[#5b403d] w-full"></div>
            </div>

            {monthlyChartData.map((m, idx) => {
              const incH = maxMonthValue > 0 ? (m.income / maxMonthValue) * 100 : 0;
              const expH = maxMonthValue > 0 ? (m.expense / maxMonthValue) * 100 : 0;
              const isCurrent = idx === currentMonth && selectedYearView === 'thisYear';

              return (
                <div key={idx} className="flex-1 flex flex-col items-center h-full justify-end z-10">
                  <div className="w-full flex justify-center items-end gap-0.5 md:gap-1 h-[85%]">
                    {/* Income Bar */}
                    <div
                      style={{ height: `${Math.max(incH, m.income > 0 ? 4 : 0)}%` }}
                      title={`${m.month} รายรับ: ฿${m.income.toLocaleString()}`}
                      className="w-full max-w-[10px] md:max-w-[14px] bg-[#016619] rounded-t-xs hover:opacity-80 transition-all cursor-pointer"
                    ></div>
                    {/* Expense Bar */}
                    <div
                      style={{ height: `${Math.max(expH, m.expense > 0 ? 4 : 0)}%` }}
                      title={`${m.month} ค่าใช้จ่าย: ฿${m.expense.toLocaleString()}`}
                      className="w-full max-w-[10px] md:max-w-[14px] bg-[#af101a] rounded-t-xs hover:opacity-80 transition-all cursor-pointer"
                    ></div>
                  </div>
                  <span
                    className={`text-[10px] md:text-xs mt-2 font-medium ${
                      isCurrent ? 'text-[#af101a] font-bold' : 'text-[#5b403d]'
                    }`}
                  >
                    {m.month}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 7-Day Chart Summary */}
      <section className="bg-white rounded-[16px] p-5 shadow-[0_2px_8px_rgba(0,0,0,0.05)]">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-[17px] font-bold text-[#1a1c1c]">สรุป 7 วันล่าสุด</h3>
          <span className="material-symbols-outlined text-[#5b403d]">bar_chart</span>
        </div>

        <div className="h-40 flex items-end justify-between gap-2 pt-2 relative border-b border-[#e2e2e2]">
          {last7Days.map((d, index) => {
            const incH = max7Day > 0 ? (d.income / max7Day) * 100 : 0;
            const expH = max7Day > 0 ? (d.expense / max7Day) * 100 : 0;

            return (
              <div key={index} className="flex-1 flex flex-col items-center h-full justify-end z-10">
                <div className="w-full flex justify-center items-end gap-1 h-[85%]">
                  <div
                    style={{ height: `${Math.max(incH, d.income > 0 ? 4 : 0)}%` }}
                    className="w-full max-w-[14px] bg-[#016619] rounded-t-xs hover:opacity-80 transition-all cursor-pointer"
                    title={`รายรับ: ฿${d.income.toLocaleString()}`}
                  ></div>
                  <div
                    style={{ height: `${Math.max(expH, d.expense > 0 ? 4 : 0)}%` }}
                    className="w-full max-w-[14px] bg-[#af101a] rounded-t-xs hover:opacity-80 transition-all cursor-pointer"
                    title={`รายจ่าย: ฿${d.expense.toLocaleString()}`}
                  ></div>
                </div>
                <span className="text-xs text-[#5b403d] font-medium mt-1.5">{d.label}</span>
              </div>
            );
          })}
        </div>

        <div className="flex justify-center gap-4 mt-3 text-xs font-medium text-[#5b403d]">
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 rounded-xs bg-[#016619]"></div>
            <span>รายรับ</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 rounded-xs bg-[#af101a]"></div>
            <span>รายจ่าย</span>
          </div>
        </div>
      </section>

      {/* Top Expenses List (This Month) */}
      <section className="bg-white rounded-[16px] shadow-[0_2px_8px_rgba(0,0,0,0.05)] overflow-hidden">
        <div className="p-4 md:p-5 border-b border-[#e2e2e2] flex justify-between items-center bg-[#f3f3f3]/60">
          <h3 className="text-[17px] font-bold text-[#1a1c1c]">
            รายการค่าใช้จ่ายสูงสุด (เดือนนี้)
          </h3>
          <span className="text-xs font-medium text-[#795900]">
            {topExpenses.length} รายการ
          </span>
        </div>

        <div className="divide-y divide-[#eeeeee]">
          {topExpenses.length === 0 ? (
            <div className="p-8 text-center text-xs text-[#5b403d]">
              ไม่มีรายการค่าใช้จ่ายในเดือนนี้
            </div>
          ) : (
            topExpenses.map((t, idx) => {
              const cat = getCategoryById(t.category);
              const formattedDate = new Date(t.date).toLocaleDateString('th-TH', {
                day: 'numeric',
                month: 'short',
                year: 'numeric'
              });

              return (
                <div
                  key={idx}
                  className="p-4 flex items-center justify-between hover:bg-[#f9f9f9] transition-colors"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="w-11 h-11 rounded-xl bg-[#ffdad6] text-[#ba1a1a] flex items-center justify-center shrink-0">
                      <span className="material-symbols-outlined icon-fill text-[22px]">
                        {cat.icon}
                      </span>
                    </div>
                    <div className="min-w-0">
                      <h4 className="text-sm font-semibold text-[#1a1c1c] truncate">
                        {t.categoryName || cat.name}
                      </h4>
                      <p className="text-xs text-[#5b403d] truncate">
                        {t.supplierOrCustomer ? `ซัพพลายเออร์: ${t.supplierOrCustomer}` : t.note || 'ค่าใช้จ่ายฟาร์ม'}
                      </p>
                    </div>
                  </div>

                  <div className="text-right shrink-0 ml-3">
                    <div className="text-sm md:text-base font-bold text-[#af101a]">
                      - ฿ {t.amount.toLocaleString('th-TH', { minimumFractionDigits: 2 })}
                    </div>
                    <span className="text-[11px] text-[#5b403d]">{formattedDate}</span>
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
