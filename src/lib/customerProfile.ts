import { db } from './firebase';
import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  collection,
  query,
  where,
  getDocs,
  onSnapshot,
  orderBy,
  serverTimestamp,
} from 'firebase/firestore';
import { OrderStatus } from '../types';

export interface SavedAddress {
  id: string;
  label: 'منزل' | 'عمل' | 'آخر';
  governorate: string;
  address: string;
  nearestLandmark?: string;
  recipientName: string;
  recipientPhone: string;
  isDefault: boolean;
}

export interface CustomerProfile {
  uid: string;
  fullName: string;
  phone: string;
  altPhone?: string;
  preferredGovernorate: string;
  deliveryInstructions?: string;
  autofillEnabled: boolean;
  preferredPaymentMethod?: string;
  addresses: SavedAddress[];
  updatedAt?: string;
}

export interface GuestDeviceProfile {
  fullName: string;
  phone: string;
  altPhone?: string;
  governorate: string;
  address: string;
  nearestLandmark?: string;
  deliveryInstructions?: string;
  rememberDevice: boolean;
}

const USERS_COLLECTION = 'users';
const ORDERS_COLLECTION = 'orders';

const GUEST_STORAGE_KEY = 'indexes_guest_profile_v2';
const CHECKOUT_DRAFT_KEY = 'indexes_checkout_draft_v1';

/**
 * Converts Arabic/Eastern digits (٠١٢٣٤٥٦٧٨٩) to standard digits (0123456789)
 */
export function normalizePhoneDigits(input: string): string {
  if (!input) return '';
  const arabicDigits = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
  let result = input;
  for (let i = 0; i < 10; i++) {
    result = result.replace(new RegExp(arabicDigits[i], 'g'), i.toString());
  }
  return result;
}

/**
 * Format phone string for clean presentation or masking
 */
export function maskPhoneNumber(phone: string): string {
  const clean = normalizePhoneDigits(phone).replace(/[^\d]/g, '');
  if (clean.length < 6) return phone;
  const start = clean.slice(0, 3);
  const end = clean.slice(-2);
  return `${start}****${end}`;
}

/**
 * Fetch customer profile from Firestore
 */
export async function getCustomerProfile(uid: string): Promise<CustomerProfile | null> {
  if (!uid) return null;
  try {
    const userDocRef = doc(db, USERS_COLLECTION, uid);
    const snap = await getDoc(userDocRef);
    if (snap.exists()) {
      return { uid, ...snap.data() } as CustomerProfile;
    }
    return null;
  } catch (err) {
    console.warn('Failed to fetch customer profile:', err);
    return null;
  }
}

/**
 * Save or update customer profile in Firestore
 */
export async function saveCustomerProfile(
  uid: string,
  profileData: Partial<CustomerProfile>
): Promise<CustomerProfile> {
  if (!uid) throw new Error('User ID is required to save profile');

  const docRef = doc(db, USERS_COLLECTION, uid);
  const existing = await getCustomerProfile(uid);

  const updatedProfile: CustomerProfile = {
    uid,
    fullName: profileData.fullName ?? existing?.fullName ?? '',
    phone: normalizePhoneDigits(profileData.phone ?? existing?.phone ?? ''),
    altPhone: profileData.altPhone !== undefined ? normalizePhoneDigits(profileData.altPhone) : existing?.altPhone,
    preferredGovernorate: profileData.preferredGovernorate ?? existing?.preferredGovernorate ?? 'صنعاء',
    deliveryInstructions: profileData.deliveryInstructions ?? existing?.deliveryInstructions,
    autofillEnabled: profileData.autofillEnabled ?? existing?.autofillEnabled ?? true,
    preferredPaymentMethod: profileData.preferredPaymentMethod ?? existing?.preferredPaymentMethod ?? 'cash',
    addresses: profileData.addresses ?? existing?.addresses ?? [],
    updatedAt: new Date().toISOString(),
  };

  await setDoc(docRef, { ...updatedProfile, serverUpdatedAt: serverTimestamp() }, { merge: true });
  return updatedProfile;
}

/**
 * Add a new saved address to customer profile
 */
export async function addCustomerAddress(
  uid: string,
  newAddress: Omit<SavedAddress, 'id'>
): Promise<SavedAddress[]> {
  const profile = await getCustomerProfile(uid);
  const existingAddresses = profile?.addresses || [];

  const addressId = `addr_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`;
  const created: SavedAddress = {
    ...newAddress,
    id: addressId,
    recipientPhone: newAddress.recipientPhone ? normalizePhoneDigits(newAddress.recipientPhone) : undefined,
    isDefault: newAddress.isDefault || existingAddresses.length === 0,
  };

  let updatedList = [...existingAddresses];
  if (created.isDefault) {
    updatedList = updatedList.map((a) => ({ ...a, isDefault: false }));
  }
  updatedList.push(created);

  await saveCustomerProfile(uid, { addresses: updatedList });
  return updatedList;
}

/**
 * Delete a saved address
 */
export async function deleteCustomerAddress(uid: string, addressId: string): Promise<SavedAddress[]> {
  const profile = await getCustomerProfile(uid);
  if (!profile) return [];

  let updatedList = profile.addresses.filter((a) => a.id !== addressId);
  if (updatedList.length > 0 && !updatedList.some((a) => a.isDefault)) {
    updatedList[0].isDefault = true;
  }

  await saveCustomerProfile(uid, { addresses: updatedList });
  return updatedList;
}

/**
 * Set default address
 */
export async function setDefaultCustomerAddress(uid: string, addressId: string): Promise<SavedAddress[]> {
  const profile = await getCustomerProfile(uid);
  if (!profile) return [];

  const updatedList = profile.addresses.map((a) => ({
    ...a,
    isDefault: a.id === addressId,
  }));

  await saveCustomerProfile(uid, { addresses: updatedList });
  return updatedList;
}

/**
 * Local storage guest profile helpers
 */
export function getGuestDeviceProfile(): GuestDeviceProfile | null {
  try {
    const raw = localStorage.getItem(GUEST_STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as GuestDeviceProfile;
  } catch {
    return null;
  }
}

export function saveGuestDeviceProfile(profile: GuestDeviceProfile): void {
  try {
    localStorage.setItem(GUEST_STORAGE_KEY, JSON.stringify(profile));
  } catch (e) {
    console.warn('Failed to save guest profile to localStorage', e);
  }
}

export function clearGuestDeviceProfile(): void {
  try {
    localStorage.removeItem(GUEST_STORAGE_KEY);
  } catch (e) {
    console.warn('Failed to clear guest profile', e);
  }
}

/**
 * Checkout Draft local storage helpers
 */
export function saveCheckoutDraft(draft: Record<string, unknown>): void {
  try {
    localStorage.setItem(CHECKOUT_DRAFT_KEY, JSON.stringify(draft));
  } catch (e) {
    console.warn('Failed to save checkout draft', e);
  }
}

export function getCheckoutDraft(): Record<string, unknown> | null {
  try {
    const raw = localStorage.getItem(CHECKOUT_DRAFT_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function clearCheckoutDraft(): void {
  try {
    localStorage.removeItem(CHECKOUT_DRAFT_KEY);
  } catch (e) {
    console.warn('Failed to clear checkout draft', e);
  }
}

/**
 * Real-time subscription to authenticated user's orders in Firestore
 */
export function subscribeToCustomerOrders(
  userId: string,
  callback: (orders: OrderStatus[], loading: boolean, error?: string) => void
): () => void {
  if (!userId) {
    callback([], false);
    return () => {};
  }

  const ordersRef = collection(db, ORDERS_COLLECTION);
  const q = query(ordersRef, where('userId', '==', userId));

  return onSnapshot(
    q,
    (snapshot) => {
      const orders: OrderStatus[] = [];
      snapshot.forEach((docSnap) => {
        const data = docSnap.data();
        orders.push({
          id: docSnap.id,
          orderNumber: data.orderNumber || docSnap.id,
          customerName: data.customerName || '',
          phone: data.phone || '',
          governorate: data.governorate || '',
          address: data.address || '',
          items: data.items || [],
          totalPriceYER: data.totalPriceYER || 0,
          status: data.status || 'received',
          statusLabel: data.statusLabel || 'تم استلام الطلب',
          date: data.date || new Date().toLocaleDateString('ar-YE'),
          paymentMethod: data.paymentMethod || 'الدفع عند الاستلام',
        } as OrderStatus);
      });

      // Sort client-side by createdAt / date descending
      orders.sort((a, b) => b.id.localeCompare(a.id));
      callback(orders, false);
    },
    (err) => {
      console.warn('Customer orders subscription warning:', err);
      callback([], false, 'لم نتمكن من جلب الطلبات مباشرة. يمكنك البحث برقم الطلب.');
    }
  );
}
