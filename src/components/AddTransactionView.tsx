import React, { useState } from 'react';
import { User } from 'firebase/auth';
import { TransactionType } from '../types';
import {
  INCOME_CATEGORIES,
  EXPENSE_CATEGORIES,
  getCategoryById
} from '../constants/categories';

interface AddTransactionViewProps {
  user: User | null;
  onAddTransaction: (data: {
    type: TransactionType;
    amount: number;
    date: string;
    category: string;
    categoryName?: string;
    note?: string;
    supplierOrCustomer?: string;
  }) => Promise<void>;
  onSuccessNavigate?: () => void;
}

export const AddTransactionView: React.FC<AddTransactionViewProps> = ({
  user,
  onAddTransaction,
  onSuccessNavigate
}) => {
  const todayStr = new Date().toISOString().split('T')[0];
  const [type, setType] = useState<TransactionType>('income');
  const [amount, setAmount] = useState<string>('');
  const [date, setDate] = useState<string>(todayStr);
  const [category, setCategory] = useState<string>(
    type === 'income' ? INCOME_CATEGORIES[0].id : EXPENSE_CATEGORIES[0].id
  );
  const [note, setNote] = useState<string>('');
  const [supplierOrCustomer, setSupplierOrCustomer] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [showToast, setShowToast] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string>('บันทึกข้อมูลสำเร็จ');

  // Handle Type Change
  const handleTypeChange = (newType: TransactionType) => {
    setType(newType);
    if (newType === 'income') {
      setCategory(INCOME_CATEGORIES[0].id);
    } else {
      setCategory(EXPENSE_CATEGORIES[0].id);
    }
  };

  // Preset amount helper
  const handleAddPresetAmount = (value: number) => {
    const current = parseFloat(amount) || 0;
    setAmount((current + value).toString());
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsedAmount = parseFloat(amount);
    if (isNaN(parsedAmount) || parsedAmount <= 0) {
      alert('กรุณาระบุจำนวนเงินที่ถูกต้อง');
      return;
    }

    if (!category) {
      alert('กรุณาเลือกหมวดหมู่');
      return;
    }

    try {
      setIsSubmitting(true);
      const catInfo = getCategoryById(category);
      await onAddTransaction({
        type,
        amount: parsedAmount,
        date: date || todayStr,
        category,
        categoryName: catInfo.name,
        note: note.trim() || undefined,
        supplierOrCustomer: supplierOrCustomer.trim() || undefined
      });

      // Show toast
      setToastMessage(
        type === 'income'
          ? `บันทึกรายรับ ฿${parsedAmount.toLocaleString()} สำเร็จ`
          : `บันทึกรายจ่าย ฿${parsedAmount.toLocaleString()} สำเร็จ`
      );
      setShowToast(true);

      // Reset form fields
      setAmount('');
      setNote('');
      setSupplierOrCustomer('');
      setDate(todayStr);

      setTimeout(() => {
        setShowToast(false);
        if (onSuccessNavigate) {
          onSuccessNavigate();
        }
      }, 1400);
    } catch (err: any) {
      console.error('Error adding transaction:', err);
      alert('เกิดข้อผิดพลาดในการบันทึก: ' + (err.message || err));
    } finally {
      setIsSubmitting(false);
    }
  };

  const activeCategories = type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;

  return (
    <main className="max-w-screen-md mx-auto px-4 md:px-8 py-6 md:py-8 space-y-6">
      {/* Title */}
      <div>
        <h2 className="text-[24px] md:text-[28px] font-bold text-[#1a1c1c] tracking-tight">
          เพิ่มรายการใหม่
        </h2>
        <p className="text-[14px] text-[#5b403d]">บันทึกรายรับหรือรายจ่ายของฟาร์มไก่นำโชค</p>
      </div>

      {/* Form Card */}
      <div className="bg-white rounded-[16px] shadow-[0_2px_8px_rgba(0,0,0,0.05)] p-5 md:p-8 border-l-[4px] border-[#fec330]">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Toggle Income / Expense */}
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => handleTypeChange('income')}
              className={`flex items-center justify-center gap-2 py-3.5 px-4 rounded-xl border font-semibold text-sm transition-all duration-200 cursor-pointer ${
                type === 'income'
                  ? 'bg-[#298030] text-[#daffd1] border-[#298030] shadow-[0_3px_8px_rgba(41,128,48,0.25)]'
                  : 'bg-[#f3f3f3] text-[#5b403d] border-[#e2e2e2] hover:bg-[#e8e8e8]'
              }`}
            >
              <span className="material-symbols-outlined text-[22px]">arrow_circle_up</span>
              <span>รายรับ</span>
            </button>

            <button
              type="button"
              onClick={() => handleTypeChange('expense')}
              className={`flex items-center justify-center gap-2 py-3.5 px-4 rounded-xl border font-semibold text-sm transition-all duration-200 cursor-pointer ${
                type === 'expense'
                  ? 'bg-[#d32f2f] text-white border-[#d32f2f] shadow-[0_3px_8px_rgba(211,47,47,0.25)]'
                  : 'bg-[#f3f3f3] text-[#5b403d] border-[#e2e2e2] hover:bg-[#e8e8e8]'
              }`}
            >
              <span className="material-symbols-outlined text-[22px]">arrow_circle_down</span>
              <span>รายจ่าย</span>
            </button>
          </div>

          {/* Amount Field */}
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-[#5b403d]" htmlFor="amount">
              จำนวนเงิน (บาท) <span className="text-[#d32f2f]">*</span>
            </label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-lg font-bold text-[#5b403d]">
                ฿
              </span>
              <input
                id="amount"
                type="number"
                step="any"
                min="0"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0.00"
                required
                className="w-full bg-[#f3f3f3] hover:bg-[#eeeeee] focus:bg-white text-xl md:text-2xl font-bold text-[#1a1c1c] pl-10 pr-4 py-3.5 rounded-xl border-b-2 border-[#8f6f6c] focus:border-[#d32f2f] focus:outline-none transition-colors"
              />
            </div>

            {/* Quick preset amount buttons */}
            <div className="flex flex-wrap gap-1.5 pt-1">
              {[500, 1000, 5000, 10000, 50000].map((val) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => handleAddPresetAmount(val)}
                  className="text-xs bg-[#eeeeee] hover:bg-[#fec330]/30 text-[#1a1c1c] font-medium px-2.5 py-1 rounded-full border border-[#e2e2e2] transition-colors"
                >
                  +{val.toLocaleString()}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setAmount('')}
                className="text-xs text-[#d32f2f] hover:underline px-2 py-1"
              >
                ล้าง
              </button>
            </div>
          </div>

          {/* Date Picker */}
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-[#5b403d]" htmlFor="date">
              วันที่ทำรายการ <span className="text-[#d32f2f]">*</span>
            </label>
            <div className="relative">
              <input
                id="date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
                className="w-full bg-[#f3f3f3] hover:bg-[#eeeeee] focus:bg-white text-base text-[#1a1c1c] px-4 py-3 rounded-xl border-b-2 border-[#8f6f6c] focus:border-[#d32f2f] focus:outline-none transition-colors"
              />
            </div>
          </div>

          {/* Category Selector */}
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-[#5b403d]" htmlFor="category">
              หมวดหมู่รายการ <span className="text-[#d32f2f]">*</span>
            </label>
            <div className="relative">
              <select
                id="category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                required
                className="w-full bg-[#f3f3f3] hover:bg-[#eeeeee] focus:bg-white text-base font-medium text-[#1a1c1c] px-4 py-3.5 rounded-xl border-b-2 border-[#8f6f6c] focus:border-[#d32f2f] focus:outline-none appearance-none transition-colors pr-10"
              >
                {activeCategories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
              <span className="material-symbols-outlined absolute right-3.5 top-1/2 -translate-y-1/2 text-[#5b403d] pointer-events-none">
                arrow_drop_down
              </span>
            </div>
          </div>

          {/* Supplier / Customer / Reference (Optional) */}
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-[#5b403d]" htmlFor="supplier">
              {type === 'income' ? 'ชื่อลูกค้า / บิลเลขที่' : 'ซัพพลายเออร์ / ร้านค้า'} (ไม่บังคับ)
            </label>
            <input
              id="supplier"
              type="text"
              value={supplierOrCustomer}
              onChange={(e) => setSupplierOrCustomer(e.target.value)}
              placeholder={type === 'income' ? 'เช่น ร้านอาหารตามสั่ง, INV-2608' : 'เช่น บจก. เกษตรไทย, การไฟฟ้าฯ'}
              className="w-full bg-[#f3f3f3] hover:bg-[#eeeeee] focus:bg-white text-sm text-[#1a1c1c] px-4 py-3 rounded-xl border-b-2 border-[#8f6f6c] focus:border-[#d32f2f] focus:outline-none transition-colors"
            />
          </div>

          {/* Note (Optional) */}
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-[#5b403d]" htmlFor="note">
              บันทึกเพิ่มเติม (ไม่บังคับ)
            </label>
            <textarea
              id="note"
              rows={2}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="เช่น ล็อตที่ 4 ฟาร์ม 2 หรือรายละเอียดเพิ่มเติม"
              className="w-full bg-[#f3f3f3] hover:bg-[#eeeeee] focus:bg-white text-sm text-[#1a1c1c] px-4 py-3 rounded-xl border-b-2 border-[#8f6f6c] focus:border-[#d32f2f] focus:outline-none transition-colors resize-none"
            />
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-[#d32f2f] hover:bg-[#af101a] text-white py-4 rounded-full font-bold text-base shadow-[0_4px_14px_rgba(211,47,47,0.3)] active:scale-98 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
          >
            {isSubmitting ? (
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
            ) : (
              <>
                <span className="material-symbols-outlined icon-fill text-[20px]">save</span>
                <span>บันทึกรายการลง Firebase</span>
              </>
            )}
          </button>
        </form>
      </div>

      {/* Success Toast */}
      <div
        className={`fixed bottom-24 left-1/2 -translate-x-1/2 bg-[#2f3131] text-white px-6 py-3.5 rounded-full shadow-2xl flex items-center gap-3 transition-all duration-300 z-50 ${
          showToast ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4 pointer-events-none'
        }`}
      >
        <span className="material-symbols-outlined text-[#82db7e] text-[22px]">
          check_circle
        </span>
        <span className="text-sm font-medium">{toastMessage}</span>
      </div>
    </main>
  );
};
