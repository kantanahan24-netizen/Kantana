import React, { useState } from 'react';
import { User } from 'firebase/auth';
import { signInWithGoogle, logOut, seedSampleDataIfEmpty } from '../firebase';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: User | null;
  totalTransactionsCount: number;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  user,
  totalTransactionsCount
}) => {
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  const fallbackAvatar =
    'https://lh3.googleusercontent.com/aida-public/AB6AXuD5HLhGDkqQEFMo_DIFQmKQ600v6O_y1-E0RlepSQwr8Vn_xim7uEyf7l6viNHTLTdTojeiUZQ1VhaTcutiW5XUumFGgbo2_u7B96JhDjPbcfXmaBzTPMOTB-7LE7iuDJ7LGil427C6gE2OgtjZ8053d-95syJzFsxivWt49xY2K9roLA26jx7u9QXSCRo04HJPfpyH6kkFdEV7WMlcp3zee5KrlyVbnujaVFUZr84RD-I4xur0hZOE';

  const handleGoogleSignIn = async () => {
    try {
      setLoading(true);
      setErrorMsg(null);
      await signInWithGoogle();
      onClose();
    } catch (err: any) {
      console.error('Login error:', err);
      setErrorMsg(err.message || 'ไม่สามารถเข้าสู่ระบบด้วย Google ได้ในขณะนี้');
    } finally {
      setLoading(false);
    }
  };

  const handleSignOut = async () => {
    try {
      setLoading(true);
      await logOut();
      onClose();
    } catch (err: any) {
      console.error('Logout error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSeedData = async () => {
    try {
      setLoading(true);
      await seedSampleDataIfEmpty(user);
      alert('โหลดข้อมูลตัวอย่างเริ่มต้นเรียบร้อยแล้ว');
      onClose();
    } catch (err) {
      alert('เกิดข้อผิดพลาดในการโหลดข้อมูลตัวอย่าง');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
      <div className="bg-white rounded-3xl p-6 md:p-8 w-full max-w-md shadow-2xl relative border border-[#e4beba]/50 animate-in fade-in zoom-in-95 duration-200">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute right-4 top-4 w-9 h-9 rounded-full bg-[#f3f3f3] hover:bg-[#e2e2e2] text-[#5b403d] flex items-center justify-center transition-colors"
        >
          <span className="material-symbols-outlined text-[20px]">close</span>
        </button>

        {/* Header with Brand */}
        <div className="flex items-center gap-3 mb-5">
          <div className="w-12 h-12 rounded-2xl bg-[#af101a]/10 flex items-center justify-center text-[#af101a]">
            <span className="material-symbols-outlined icon-fill text-[28px]">
              account_balance_wallet
            </span>
          </div>
          <div>
            <h3 className="text-lg font-bold text-[#af101a]">บริษัท ไก่นำโชค จำกัด</h3>
            <p className="text-xs text-[#5b403d]">ระบบฐานข้อมูล Firebase: Kaikai-Server</p>
          </div>
        </div>

        {errorMsg && (
          <div className="mb-4 p-3 bg-[#ffdad6] text-[#93000a] text-xs rounded-xl border border-[#ba1a1a]/30">
            {errorMsg}
          </div>
        )}

        {user ? (
          /* User Profile & Sign Out */
          <div className="space-y-5">
            <div className="p-4 bg-[#f9f9f9] rounded-2xl border border-[#e2e2e2] flex items-center gap-3.5">
              <div className="w-14 h-14 rounded-full overflow-hidden border-2 border-[#fec330] shrink-0">
                <img
                  src={user.photoURL || fallbackAvatar}
                  alt={user.displayName || 'Profile'}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1">
                  <span className="text-sm font-bold text-[#1a1c1c] truncate">
                    {user.displayName || 'ผู้ดูแลระบบ'}
                  </span>
                  <span className="material-symbols-outlined text-[16px] text-emerald-600">
                    check_circle
                  </span>
                </div>
                <p className="text-xs text-[#5b403d] truncate">{user.email}</p>
                <span className="inline-block mt-1 text-[10px] font-bold bg-[#daffd1] text-[#005312] px-2 py-0.5 rounded-full">
                  เข้าสู่ระบบ Gmail แล้ว
                </span>
              </div>
            </div>

            <div className="bg-[#f3f3f3] p-3.5 rounded-xl text-xs text-[#5b403d] space-y-1">
              <div className="flex justify-between">
                <span>สถานะคลาวด์ Firebase:</span>
                <span className="font-semibold text-emerald-700">เชื่อมต่อเรียบร้อย</span>
              </div>
              <div className="flex justify-between">
                <span>จำนวนรายการในระบบ:</span>
                <span className="font-semibold text-[#1a1c1c]">{totalTransactionsCount} รายการ</span>
              </div>
            </div>

            <div className="space-y-2 pt-2">
              <button
                onClick={handleSignOut}
                disabled={loading}
                className="w-full py-3 rounded-full bg-[#f3f3f3] hover:bg-[#ffdad6] text-[#ba1a1a] font-bold text-sm transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                <span className="material-symbols-outlined text-[18px]">logout</span>
                <span>ออกจากระบบ</span>
              </button>
            </div>
          </div>
        ) : (
          /* Google Sign In Options */
          <div className="space-y-4">
            <div className="p-4 bg-[#fff2f0] border border-[#ffdad6] rounded-2xl">
              <p className="text-xs text-[#5b403d] leading-relaxed">
                เข้าสู่ระบบด้วยบัญชี Google (Gmail) เพื่อบันทึกและซิงค์ข้อมูลรายรับ-รายจ่ายของฟาร์มไปยังระบบคลาวด์ <strong>Firebase (Kaikai-Server)</strong> แบบเรียลไทม์
              </p>
            </div>

            <button
              onClick={handleGoogleSignIn}
              disabled={loading}
              className="w-full py-3.5 px-4 rounded-full bg-white hover:bg-[#f3f3f3] text-[#1a1c1c] font-semibold text-sm border-2 border-[#e2e2e2] shadow-sm active:scale-98 transition-all flex items-center justify-center gap-3 cursor-pointer disabled:opacity-50"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-[#af101a] border-t-transparent rounded-full animate-spin"></div>
              ) : (
                <>
                  <svg className="w-5 h-5" viewBox="0 0 24 24">
                    <path
                      fill="#4285F4"
                      d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.33 24 12 24Z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.16 0 9.97 0 12s.45 3.84 1.25 5.42l4.03-3.15Z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.33 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98Z"
                    />
                  </svg>
                  <span>เข้าสู่ระบบด้วย Google (Gmail)</span>
                </>
              )}
            </button>

            {totalTransactionsCount === 0 && (
              <button
                onClick={handleSeedData}
                disabled={loading}
                className="w-full py-2.5 rounded-full text-xs font-semibold text-[#795900] bg-[#fec330]/20 hover:bg-[#fec330]/40 transition-colors flex items-center justify-center gap-1.5"
              >
                <span className="material-symbols-outlined text-[16px]">dataset</span>
                <span>โหลดข้อมูลจำลองเริ่มต้น (Seed Demo Data)</span>
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
