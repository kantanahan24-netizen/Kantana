import React, { useState, useMemo } from 'react';
import { Transaction } from '../types';
import { getCategoryById } from '../constants/categories';

interface TransactionsViewProps {
  transactions: Transaction[];
  onDeleteTransaction: (id: string) => Promise<void>;
  onNavigateAdd: () => void;
}

export const TransactionsView: React.FC<TransactionsViewProps> = ({
  transactions,
  onDeleteTransaction,
  onNavigateAdd
}) => {
  const [selectedMonth, setSelectedMonth] = useState<string>('all');
  const [selectedType, setSelectedType] = useState<'all' | 'income' | 'expense'>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // Generate available Month/Year options from transactions
  const monthOptions = useMemo(() => {
    const set = new Set<string>();
    transactions.forEach((t) => {
      if (t.date) {
        const ym = t.date.slice(0, 7); // YYYY-MM
        set.add(ym);
      }
    });

    const currentYM = new Date().toISOString().slice(0, 7);
    set.add(currentYM);

    return Array.from(set).sort().reverse();
  }, [transactions]);

  // Format month string into Thai (e.g. "2026-08" -> "สิงหาคม 2569")
  const formatMonthThai = (ym: string) => {
    if (ym === 'all') return 'ทุกช่วงเวลา';
    const [year, month] = ym.split('-');
    const date = new Date(parseInt(year, 10), parseInt(month, 10) - 1, 1);
    return date.toLocaleDateString('th-TH', { month: 'long', year: 'numeric' });
  };

  // Filtered transactions
  const filteredTransactions = useMemo(() => {
    return transactions.filter((t) => {
      // Month filter
      if (selectedMonth !== 'all' && !t.date.startsWith(selectedMonth)) {
        return false;
      }
      // Type filter
      if (selectedType !== 'all' && t.type !== selectedType) {
        return false;
      }
      // Search filter
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const cat = getCategoryById(t.category);
        const matchTitle = (t.categoryName || cat.name).toLowerCase().includes(q);
        const matchNote = (t.note || '').toLowerCase().includes(q);
        const matchSupplier = (t.supplierOrCustomer || '').toLowerCase().includes(q);
        const matchAmount = t.amount.toString().includes(q);
        if (!matchTitle && !matchNote && !matchSupplier && !matchAmount) {
          return false;
        }
      }
      return true;
    });
  }, [transactions, selectedMonth, selectedType, searchQuery]);

  // Summary Metrics for the current filter
  const summary = useMemo(() => {
    let income = 0;
    let expense = 0;
    filteredTransactions.forEach((t) => {
      if (t.type === 'income') income += t.amount;
      else expense += t.amount;
    });
    return {
      income,
      expense,
      balance: income - expense,
      ratio: income > 0 ? Math.min(100, Math.round(((income - expense) / income) * 100)) : 0
    };
  }, [filteredTransactions]);

  // Group transactions by date
  const groupedByDate = useMemo(() => {
    const groups: { [dateStr: string]: Transaction[] } = {};
    filteredTransactions.forEach((t) => {
      if (!groups[t.date]) {
        groups[t.date] = [];
      }
      groups[t.date].push(t);
    });
    return groups;
  }, [filteredTransactions]);

  const sortedDates = Object.keys(groupedByDate).sort().reverse();

  const handleDelete = async (id: string, name: string) => {
    if (window.confirm(`ยืนยันการลบรายการ "${name}" หรือไม่?`)) {
      try {
        setDeletingId(id);
        await onDeleteTransaction(id);
      } catch (err) {
        alert('เกิดข้อผิดพลาดในการลบรายการ');
      } finally {
        setDeletingId(null);
      }
    }
  };

  return (
    <main className="max-w-7xl mx-auto px-4 md:px-8 py-6 md:py-8 space-y-6">
      {/* Title & Filter Section */}
      <section>
        <div className="bg-white rounded-[16px] shadow-[0_2px_8px_rgba(0,0,0,0.05)] p-5 border-l-[4px] border-[#af101a] relative overflow-hidden">
          <div className="flex flex-col md:flex-row md:items-end gap-4 justify-between">
            {/* Month Dropdown */}
            <div className="flex-1 min-w-[200px]">
              <label className="block text-xs font-semibold text-[#5b403d] mb-1.5" htmlFor="monthFilter">
                เลือกเดือน / ปี
              </label>
              <div className="relative">
                <select
                  id="monthFilter"
                  value={selectedMonth}
                  onChange={(e) => setSelectedMonth(e.target.value)}
                  className="w-full bg-[#f3f3f3] hover:bg-[#eeeeee] focus:bg-white text-sm font-medium text-[#1a1c1c] py-2.5 pl-3.5 pr-10 rounded-xl border-b-2 border-[#8f6f6c] focus:border-[#af101a] focus:outline-none appearance-none transition-colors"
                >
                  <option value="all">ทุกช่วงเวลา</option>
                  {monthOptions.map((ym) => (
                    <option key={ym} value={ym}>
                      {formatMonthThai(ym)}
                    </option>
                  ))}
                </select>
                <span className="material-symbols-outlined absolute right-3 top-1/2 -translate-y-1/2 text-[#5b403d] pointer-events-none">
                  arrow_drop_down
                </span>
              </div>
            </div>

            {/* Type Quick Selector */}
            <div className="flex bg-[#f3f3f3] p-1 rounded-xl border border-[#e2e2e2]">
              <button
                onClick={() => setSelectedType('all')}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-all ${
                  selectedType === 'all'
                    ? 'bg-white text-[#1a1c1c] shadow-xs font-bold'
                    : 'text-[#5b403d] hover:text-[#1a1c1c]'
                }`}
              >
                ทั้งหมด
              </button>
              <button
                onClick={() => setSelectedType('income')}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-all ${
                  selectedType === 'income'
                    ? 'bg-[#298030] text-white shadow-xs font-bold'
                    : 'text-[#5b403d] hover:text-[#298030]'
                }`}
              >
                รายรับ
              </button>
              <button
                onClick={() => setSelectedType('expense')}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-all ${
                  selectedType === 'expense'
                    ? 'bg-[#d32f2f] text-white shadow-xs font-bold'
                    : 'text-[#5b403d] hover:text-[#d32f2f]'
                }`}
              >
                รายจ่าย
              </button>
            </div>

            {/* Search Input */}
            <div className="w-full md:w-64 relative">
              <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-[#5b403d] text-[18px]">
                search
              </span>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="ค้นหาหมวดหมู่, โน้ต..."
                className="w-full bg-[#f3f3f3] text-xs text-[#1a1c1c] pl-9 pr-3 py-2.5 rounded-xl border border-[#e2e2e2] focus:bg-white focus:outline-none focus:border-[#af101a]"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-[#5b403d]"
                >
                  ✕
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Summary Cards */}
      <section className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {/* Total Income */}
        <div className="bg-white rounded-[16px] p-4 md:p-5 shadow-[0_2px_8px_rgba(0,0,0,0.05)] border-l-[4px] border-[#016619]">
          <span className="text-xs font-semibold text-[#5b403d]">รายรับรวม</span>
          <div className="text-xl md:text-2xl font-bold text-[#016619] mt-1 truncate">
            ฿{summary.income.toLocaleString()}
          </div>
          <span className="text-[11px] text-[#5b403d]">
            {filteredTransactions.filter((t) => t.type === 'income').length} รายการ
          </span>
        </div>

        {/* Total Expense */}
        <div className="bg-white rounded-[16px] p-4 md:p-5 shadow-[0_2px_8px_rgba(0,0,0,0.05)] border-l-[4px] border-[#af101a]">
          <span className="text-xs font-semibold text-[#5b403d]">รายจ่ายรวม</span>
          <div className="text-xl md:text-2xl font-bold text-[#af101a] mt-1 truncate">
            ฿{summary.expense.toLocaleString()}
          </div>
          <span className="text-[11px] text-[#5b403d]">
            {filteredTransactions.filter((t) => t.type === 'expense').length} รายการ
          </span>
        </div>

        {/* Balance / Net */}
        <div className="bg-white rounded-[16px] p-4 md:p-5 shadow-[0_2px_8px_rgba(0,0,0,0.05)] border-l-[4px] border-[#795900] col-span-2">
          <div className="flex justify-between items-center">
            <span className="text-xs font-semibold text-[#5b403d]">ยอดคงเหลือสุทธิ</span>
            <span className="text-xs font-bold text-[#795900]">
              {summary.income > 0 ? `กำไร ${summary.ratio}%` : ''}
            </span>
          </div>
          <div className={`text-xl md:text-2xl font-bold mt-1 truncate ${summary.balance >= 0 ? 'text-[#1a1c1c]' : 'text-[#ba1a1a]'}`}>
            {summary.balance >= 0 ? '' : '-'}฿{Math.abs(summary.balance).toLocaleString()}
          </div>
          {/* Prosperity Bar */}
          <div className="mt-2.5 bg-[#eeeeee] rounded-full h-2 overflow-hidden">
            <div
              className="bg-[#fec330] h-full rounded-full transition-all duration-500"
              style={{ width: `${Math.max(0, Math.min(100, summary.ratio))}%` }}
            ></div>
          </div>
        </div>
      </section>

      {/* Transaction List */}
      <section>
        <div className="flex justify-between items-center mb-3">
          <h3 className="text-[18px] font-bold text-[#1a1c1c]">
            รายการทั้งหมด ({filteredTransactions.length})
          </h3>
          <button
            onClick={onNavigateAdd}
            className="flex items-center gap-1.5 text-xs font-bold text-[#af101a] hover:bg-[#ffdad6]/40 px-3 py-1.5 rounded-full transition-colors"
          >
            <span className="material-symbols-outlined text-[16px]">add_circle</span>
            เพิ่มรายการ
          </button>
        </div>

        {sortedDates.length === 0 ? (
          <div className="bg-white rounded-[16px] p-12 text-center shadow-[0_2px_8px_rgba(0,0,0,0.05)] text-[#5b403d]">
            <span className="material-symbols-outlined text-5xl text-[#8f6f6c] mb-2">
              search_off
            </span>
            <p className="text-base font-semibold">ไม่พบรายการธุรกรรมตามเงื่อนไขที่เลือก</p>
            <p className="text-xs text-[#5b403d] mt-1">ลองเปลี่ยนเดือนหรือล้างคำค้นหา</p>
          </div>
        ) : (
          <div className="bg-white rounded-[16px] shadow-[0_2px_8px_rgba(0,0,0,0.05)] overflow-hidden">
            {sortedDates.map((dateStr) => {
              const dayItems = groupedByDate[dateStr];
              const dateObj = new Date(dateStr);
              const thaiDateHeader = dateObj.toLocaleDateString('th-TH', {
                day: 'numeric',
                month: 'long',
                year: 'numeric'
              });

              return (
                <div key={dateStr} className="border-b border-[#e2e2e2] last:border-b-0">
                  {/* Sticky Date Group Header */}
                  <div className="bg-[#f3f3f3] px-4 md:px-6 py-2 text-xs font-bold text-[#5b403d] flex justify-between items-center sticky top-16 z-20">
                    <span>{thaiDateHeader}</span>
                    <span className="text-[11px] font-medium text-[#795900]">
                      {dayItems.length} รายการ
                    </span>
                  </div>

                  {/* Date Items */}
                  <div className="divide-y divide-[#eeeeee]">
                    {dayItems.map((t) => {
                      const cat = getCategoryById(t.category);
                      const isIncome = t.type === 'income';

                      return (
                        <div
                          key={t.id}
                          className="flex items-center justify-between p-4 hover:bg-[#f9f9f9] transition-colors group"
                        >
                          <div className="flex items-center gap-3.5 min-w-0">
                            {/* Icon */}
                            <div
                              className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${
                                isIncome ? 'bg-[#daffd1] text-[#016619]' : 'bg-[#ffdad6] text-[#ba1a1a]'
                              }`}
                            >
                              <span className="material-symbols-outlined icon-fill text-[22px]">
                                {cat.icon}
                              </span>
                            </div>

                            {/* Title & Subtitle */}
                            <div className="min-w-0">
                              <p className="text-[15px] font-semibold text-[#1a1c1c] truncate">
                                {t.categoryName || cat.name}
                              </p>
                              <p className="text-[12px] text-[#5b403d] truncate">
                                {t.supplierOrCustomer || t.note || (isIncome ? 'รายรับฟาร์ม' : 'รายจ่ายฟาร์ม')}
                              </p>
                            </div>
                          </div>

                          {/* Amount Badge & Delete button */}
                          <div className="flex items-center gap-3 shrink-0 ml-3">
                            <div className="text-right">
                              <span
                                className={`inline-block font-bold text-sm md:text-base px-2.5 py-1 rounded-md ${
                                  isIncome
                                    ? 'text-[#016619] bg-[#daffd1]/70'
                                    : 'text-[#ba1a1a] bg-[#ffdad6]/70'
                                }`}
                              >
                                {isIncome ? `+ ฿${t.amount.toLocaleString('th-TH', { minimumFractionDigits: 2 })}` : `- ฿${t.amount.toLocaleString('th-TH', { minimumFractionDigits: 2 })}`}
                              </span>
                            </div>

                            {/* Delete button */}
                            <button
                              onClick={() => handleDelete(t.id, t.categoryName || cat.name)}
                              disabled={deletingId === t.id}
                              className="w-8 h-8 rounded-full flex items-center justify-center text-[#8f6f6c] hover:text-[#ba1a1a] hover:bg-[#ffdad6]/50 transition-colors opacity-60 group-hover:opacity-100"
                              title="ลบรายการ"
                            >
                              {deletingId === t.id ? (
                                <div className="w-3.5 h-3.5 border-2 border-[#ba1a1a] border-t-transparent rounded-full animate-spin"></div>
                              ) : (
                                <span className="material-symbols-outlined text-[18px]">
                                  delete
                                </span>
                              )}
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
};
