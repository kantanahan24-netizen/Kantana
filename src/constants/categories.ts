import { CategoryInfo } from '../types';

export const INCOME_CATEGORIES: CategoryInfo[] = [
  {
    id: 'sale_egg',
    name: 'ขายไข่ไก่',
    type: 'income',
    icon: 'egg',
    color: '#016619',
    bgColor: '#daffd1',
    defaultNote: 'ฟาร์ม 1'
  },
  {
    id: 'sale_chicken',
    name: 'ขายไก่เนื้อ',
    type: 'income',
    icon: 'pets',
    color: '#016619',
    bgColor: '#daffd1',
    defaultNote: 'ล็อตรวม'
  },
  {
    id: 'sale_manure',
    name: 'ขายมูลไก่ / ปุ๋ยชีวภาพ',
    type: 'income',
    icon: 'eco',
    color: '#016619',
    bgColor: '#daffd1',
    defaultNote: 'ปุ๋ยอินทรีย์'
  },
  {
    id: 'other_income',
    name: 'รายรับอื่นๆ',
    type: 'income',
    icon: 'payments',
    color: '#016619',
    bgColor: '#daffd1',
    defaultNote: 'รับชำระเงิน'
  }
];

export const EXPENSE_CATEGORIES: CategoryInfo[] = [
  {
    id: 'feed',
    name: 'ค่าอาหารสัตว์',
    type: 'expense',
    icon: 'agriculture',
    color: '#ba1a1a',
    bgColor: '#ffdad6',
    defaultNote: 'ร้านเจริญการเกษตร'
  },
  {
    id: 'utilities_power',
    name: 'ค่าไฟฟ้า (ฟาร์ม 1-3)',
    type: 'expense',
    icon: 'electric_bolt',
    color: '#ba1a1a',
    bgColor: '#ffdad6',
    defaultNote: 'การไฟฟ้าส่วนภูมิภาค'
  },
  {
    id: 'utilities_water',
    name: 'ค่าน้ำประปา',
    type: 'expense',
    icon: 'water_drop',
    color: '#ba1a1a',
    bgColor: '#ffdad6',
    defaultNote: 'รอบบิลประจำเดือน'
  },
  {
    id: 'medicine',
    name: 'ค่ายา / วัคซีน',
    type: 'expense',
    icon: 'medical_services',
    color: '#ba1a1a',
    bgColor: '#ffdad6',
    defaultNote: 'เวชภัณฑ์สัตว์'
  },
  {
    id: 'logistics',
    name: 'ค่าขนส่ง',
    type: 'expense',
    icon: 'local_shipping',
    color: '#ba1a1a',
    bgColor: '#ffdad6',
    defaultNote: 'รอบขนส่งสินค้า'
  },
  {
    id: 'wage',
    name: 'ค่าจ้างพนักงานรายวัน',
    type: 'expense',
    icon: 'engineering',
    color: '#ba1a1a',
    bgColor: '#ffdad6',
    defaultNote: 'ค่าแรงคนงาน'
  },
  {
    id: 'maintenance',
    name: 'ค่าซ่อมบำรุงโรงเรือน',
    type: 'expense',
    icon: 'build',
    color: '#ba1a1a',
    bgColor: '#ffdad6',
    defaultNote: 'ซ่อมแซมอุปกรณ์'
  },
  {
    id: 'other_expense',
    name: 'รายจ่ายอื่นๆ',
    type: 'expense',
    icon: 'receipt_long',
    color: '#ba1a1a',
    bgColor: '#ffdad6',
    defaultNote: 'เบ็ดเตล็ด'
  }
];

export const ALL_CATEGORIES = [...INCOME_CATEGORIES, ...EXPENSE_CATEGORIES];

export function getCategoryById(id: string): CategoryInfo {
  const found = ALL_CATEGORIES.find((c) => c.id === id);
  if (found) return found;

  // Fallback for custom or legacy string categories
  const isIncome = id.includes('income') || id.includes('sale') || id.includes('ขาย');
  return {
    id,
    name: id,
    type: isIncome ? 'income' : 'expense',
    icon: isIncome ? 'payments' : 'receipt_long',
    color: isIncome ? '#016619' : '#ba1a1a',
    bgColor: isIncome ? '#daffd1' : '#ffdad6'
  };
}

export const INITIAL_DEMO_TRANSACTIONS = [
  {
    type: 'income' as const,
    amount: 45000,
    date: '2026-08-24',
    category: 'sale_egg',
    categoryName: 'ขายไข่ไก่ (ฟาร์ม 1)',
    note: 'บิลเลขที่ INV-2608-001',
    supplierOrCustomer: 'สหกรณ์ผู้เลี้ยงไก่ไข่'
  },
  {
    type: 'income' as const,
    amount: 80000,
    date: '2026-08-23',
    category: 'sale_chicken',
    categoryName: 'ขายไก่เนื้อ',
    note: 'ล๊อตที่ 8/2569',
    supplierOrCustomer: 'บจก. ตลาดกลางสัตว์ปีก'
  },
  {
    type: 'expense' as const,
    amount: 32500,
    date: '2026-08-24',
    category: 'feed',
    categoryName: 'อาหารสัตว์ผสมเสร็จ (สูตร 1)',
    note: 'ซัพพลายเออร์: บจก. เกษตรไทย',
    supplierOrCustomer: 'บจก. เกษตรไทย'
  },
  {
    type: 'expense' as const,
    amount: 28400,
    date: '2026-08-22',
    category: 'utilities_power',
    categoryName: 'ค่าไฟฟ้า (ฟาร์ม 1-3)',
    note: 'การไฟฟ้าส่วนภูมิภาค',
    supplierOrCustomer: 'การไฟฟ้าส่วนภูมิภาค'
  },
  {
    type: 'expense' as const,
    amount: 15200,
    date: '2026-08-21',
    category: 'feed',
    categoryName: 'อาหารสัตว์วัยอ่อน',
    note: 'ซัพพลายเออร์: อาหารสัตว์เจริญผล',
    supplierOrCustomer: 'อาหารสัตว์เจริญผล'
  },
  {
    type: 'expense' as const,
    amount: 14000,
    date: '2026-08-20',
    category: 'wage',
    categoryName: 'ค่าจ้างพนักงานรายวัน',
    note: 'รอบ 1-15 ส.ค.',
    supplierOrCustomer: 'ทีมงานโรงเรือน 1-4'
  },
  {
    type: 'expense' as const,
    amount: 3200,
    date: '2026-08-19',
    category: 'utilities_water',
    categoryName: 'ค่าน้ำประปา',
    note: 'รอบบิล ก.ค. 69',
    supplierOrCustomer: 'การประปาส่วนภูมิภาค'
  },
  {
    type: 'income' as const,
    amount: 15000,
    date: '2026-08-18',
    category: 'sale_egg',
    categoryName: 'ขายไข่ไก่ ล็อต A',
    note: 'ส่งตลาดเช้า',
    supplierOrCustomer: 'พ่อค้าคนกลาง'
  },
  {
    type: 'expense' as const,
    amount: 2500,
    date: '2026-08-18',
    category: 'logistics',
    categoryName: 'ค่าขนส่ง - รอบเช้า',
    note: 'ค่าน้ำมันรถกระบะขนไข่',
    supplierOrCustomer: 'ปั๊ม ปตท.'
  },
  {
    type: 'income' as const,
    amount: 8200,
    date: '2026-08-17',
    category: 'other_income',
    categoryName: 'รับชำระเงิน ลูกค้า B',
    note: 'เงินโอนเข้าบัญชี',
    supplierOrCustomer: 'ลูกค้าประจำ'
  }
];
