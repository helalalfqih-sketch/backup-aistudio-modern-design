import { STORE_INFO } from '../data/mockData';
import { db } from './firebase';
import { collection, doc, setDoc, getDocs, deleteDoc, serverTimestamp } from 'firebase/firestore';

export interface YemenAddress {
  id: string;
  label: 'المنزل' | 'العمل' | 'هدية' | 'آخر';
  recipientName: string;
  primaryPhone: string;
  alternativePhone?: string;
  governorate: string;
  district: string;
  street: string;
  nearestLandmark: string;
  deliveryNotes?: string;
  isDefault?: boolean;
  createdAt?: string;
}

const ADDRESS_LOCAL_KEY = 'indexes_yemen_addresses_v1';
const ADDRESS_COLLECTION = 'customer_addresses';

export const YEMEN_GOVERNORATES = STORE_INFO.governorates;

export const YEMEN_PHONE_PREFIXES = ['77', '73', '78', '71', '70', '01', '02', '03', '04', '05', '06', '07'];

/**
 * Clean and normalize a Yemeni phone number
 */
export function normalizeYemenPhone(input: string): string {
  if (!input) return '';
  // Remove spaces, dashes, +967 or 00967
  let cleaned = input.replace(/\D/g, '');
  if (cleaned.startsWith('967')) {
    cleaned = cleaned.substring(3);
  }
  if (cleaned.startsWith('0') && cleaned.length > 9) {
    cleaned = cleaned.substring(1);
  }
  return cleaned;
}

/**
 * Validate Yemeni Phone Number
 */
export function validateYemenPhone(phone: string): { isValid: boolean; error?: string } {
  const normalized = normalizeYemenPhone(phone);
  if (!normalized) {
    return { isValid: false, error: 'يرجى إدخال رقم الهاتف' };
  }

  if (normalized.length !== 9) {
    return { isValid: false, error: 'رقم الهاتف يجب أن يتكون من 9 أرقام (مثال: 771234567)' };
  }

  const prefix = normalized.substring(0, 2);
  if (!YEMEN_PHONE_PREFIXES.includes(prefix)) {
    return { isValid: false, error: 'بداية الرقم غير صحيحة. يجب أن يبدأ بـ 77، 73، 78، 71، 70 أو رمز المحافظة' };
  }

  return { isValid: true };
}

/**
 * Calculate shipping fee based on governorate and cart total
 */
export function calculateYemenShipping(
  governorate: string,
  subtotalYER: number
): { shippingFeeYER: number; isFreeShipping: boolean; estimatedDays: string } {
  if (subtotalYER >= STORE_INFO.freeShippingThresholdYER) {
    return {
      shippingFeeYER: 0,
      isFreeShipping: true,
      estimatedDays: governorate.includes('صنعاء') ? 'خلال 24 ساعة' : 'من 2 إلى 3 أيام',
    };
  }

  // Capital & Sanaa Governorate discounted delivery
  if (governorate.includes('صنعاء') || governorate.includes('أمانة العاصمة')) {
    return {
      shippingFeeYER: 1500,
      isFreeShipping: false,
      estimatedDays: 'خلال 24 ساعة (توصيل مباشر 🛵)',
    };
  }

  // Main cities (Aden, Taiz, Ibb, Hodeidah, Dhamar)
  if (['عدن', 'تعز', 'إب', 'الحديدة', 'ذمار'].some(city => governorate.includes(city))) {
    return {
      shippingFeeYER: 2500,
      isFreeShipping: false,
      estimatedDays: 'من 24 إلى 48 ساعة 🚚',
    };
  }

  // Other governorates
  return {
    shippingFeeYER: 3500,
    isFreeShipping: false,
    estimatedDays: 'من 2 إلى 4 أيام عمل 📦',
  };
}

/**
 * Local & Firestore Address Book Management
 */
export function getSavedAddressesLocal(): YemenAddress[] {
  try {
    const raw = localStorage.getItem(ADDRESS_LOCAL_KEY);
    if (raw) {
      const addresses = JSON.parse(raw);
      if (Array.isArray(addresses)) return addresses;
    }
  } catch {
    // Ignore error
  }
  return [];
}

export function saveAddressLocal(address: Omit<YemenAddress, 'id'> & { id?: string }): YemenAddress {
  const addresses = getSavedAddressesLocal();
  const id = address.id || `addr_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
  const fullAddress: YemenAddress = {
    ...address,
    id,
    createdAt: new Date().toISOString(),
  };

  const updated = [fullAddress, ...addresses.filter(a => a.id !== id)];
  try {
    localStorage.setItem(ADDRESS_LOCAL_KEY, JSON.stringify(updated));
  } catch (err) {
    console.warn('Failed to save address locally:', err);
  }

  // Sync with Firestore asynchronously
  syncAddressToFirestore(fullAddress).catch(() => {});

  return fullAddress;
}

export function deleteAddressLocal(addressId: string): YemenAddress[] {
  const addresses = getSavedAddressesLocal().filter(a => a.id !== addressId);
  try {
    localStorage.setItem(ADDRESS_LOCAL_KEY, JSON.stringify(addresses));
  } catch {
    // Ignore error
  }

  // Delete from Firestore
  deleteDoc(doc(db, ADDRESS_COLLECTION, addressId)).catch(() => {});

  return addresses;
}

async function syncAddressToFirestore(address: YemenAddress): Promise<void> {
  try {
    const ref = doc(db, ADDRESS_COLLECTION, address.id);
    await setDoc(ref, {
      ...address,
      updatedAtServer: serverTimestamp(),
    }, { merge: true });
  } catch (err) {
    console.warn('Firestore address sync warning:', err);
  }
}

export async function fetchAddressesFromFirestore(): Promise<YemenAddress[]> {
  try {
    const snapshot = await getDocs(collection(db, ADDRESS_COLLECTION));
    const items: YemenAddress[] = [];
    snapshot.forEach(docSnap => {
      items.push({ id: docSnap.id, ...docSnap.data() } as YemenAddress);
    });
    if (items.length > 0) {
      localStorage.setItem(ADDRESS_LOCAL_KEY, JSON.stringify(items));
      return items;
    }
  } catch {
    // Fallback
  }
  return getSavedAddressesLocal();
}
