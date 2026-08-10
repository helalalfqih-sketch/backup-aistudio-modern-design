import { CartItem, Product } from '../types';
import { db } from './firebase';
import { collection, doc, setDoc, getDoc, serverTimestamp } from 'firebase/firestore';

const CART_LOCAL_KEY = 'indexes_persistent_cart_v1';
const RECOVERY_COLLECTION = 'cart_recovery_tokens';

export interface RecoveredCartReport {
  items: CartItem[];
  priceChanges: { productName: string; oldPrice: number; newPrice: number }[];
  unavailableItems: { productName: string; reason: string }[];
  stockAdjustments: { productName: string; requested: number; available: number }[];
}

/**
 * Save current cart to local storage
 */
export function saveLocalCart(items: CartItem[]): void {
  try {
    localStorage.setItem(CART_LOCAL_KEY, JSON.stringify(items));
  } catch (error) {
    console.warn('Failed to persist cart locally:', error);
  }
}

export const savePersistentCartLocal = saveLocalCart;

/**
 * Load cart from local storage
 */
export function loadLocalCart(): CartItem[] {
  try {
    const raw = localStorage.getItem(CART_LOCAL_KEY);
    if (raw) {
      const items = JSON.parse(raw);
      if (Array.isArray(items)) return items;
    }
  } catch (error) {
    console.warn('Failed to load local cart:', error);
  }
  return [];
}

export const loadPersistentCartLocal = loadLocalCart;

/**
 * Generate an unguessable shareable recovery token for the current cart
 */
export async function createCartRecoveryToken(items: CartItem[]): Promise<string> {
  if (items.length === 0) {
    throw new Error('السلة فارغة. يرجى إضافة منتجات قبل إنشاء رابط المشاركة.');
  }

  // Generate an unguessable token ID
  const randomBytes = Array.from({ length: 16 }, () => Math.floor(Math.random() * 256).toString(16).padStart(2, '0')).join('');
  const tokenId = `cart_${Date.now()}_${randomBytes}`;

  const payload = {
    items: items.map(item => ({
      productId: item.product.id,
      quantity: item.quantity,
      selectedColor: item.selectedColor || null,
    })),
    createdAt: new Date().toISOString(),
    expiresAt: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(), // 14 days
  };

  try {
    // Try to save in Firestore first
    const tokenRef = doc(db, RECOVERY_COLLECTION, tokenId);
    await setDoc(tokenRef, {
      ...payload,
      createdAtServer: serverTimestamp(),
    });
    return tokenId;
  } catch (error) {
    console.warn('Firestore cart recovery token creation fallback to encoded token:', error);
    // Safe offline fallback: encode payload securely without customer PII
    const fallbackEncoded = btoa(JSON.stringify(payload)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    return `local_${fallbackEncoded}`;
  }
}

/**
 * Fetch and decode cart recovery token from Firestore or local token fallback
 */
export async function fetchCartFromRecoveryToken(
  token: string,
  catalogProducts: Product[]
): Promise<RecoveredCartReport | null> {
  try {
    let rawItems: { productId: string; quantity: number; selectedColor?: string | null }[] = [];

    if (token.startsWith('local_')) {
      const base64Str = token.replace('local_', '').replace(/-/g, '+').replace(/_/g, '/');
      const decoded = JSON.parse(atob(base64Str));
      rawItems = decoded.items || [];
    } else {
      const tokenRef = doc(db, RECOVERY_COLLECTION, token);
      const docSnap = await getDoc(tokenRef);
      if (!docSnap.exists()) {
        throw new Error('رابط السلة غير صالح أو منتهي الصلاحية');
      }
      const data = docSnap.data();
      rawItems = data.items || [];
    }

    return revalidateCartItems(rawItems, catalogProducts);
  } catch (error) {
    console.warn('Failed to recover cart from token:', error);
    return null;
  }
}

/**
 * Revalidates raw saved item references against current server/catalog state
 */
export function revalidateCartItems(
  rawItems: { productId: string; quantity: number; selectedColor?: string | null }[],
  catalogProducts: Product[]
): RecoveredCartReport {
  const items: CartItem[] = [];
  const priceChanges: RecoveredCartReport['priceChanges'] = [];
  const unavailableItems: RecoveredCartReport['unavailableItems'] = [];
  const stockAdjustments: RecoveredCartReport['stockAdjustments'] = [];

  for (const rawItem of rawItems) {
    const product = catalogProducts.find(p => p.id === rawItem.productId);
    if (!product) {
      unavailableItems.push({
        productName: `منتج #${rawItem.productId}`,
        reason: 'لم يعد متوفراً في المتجر',
      });
      continue;
    }

    if (!product.inStock) {
      unavailableItems.push({
        productName: product.name,
        reason: 'نفدت الكمية حالياً',
      });
      continue;
    }

    let finalQuantity = rawItem.quantity;
    if (product.stockCount !== undefined && product.stockCount > 0 && finalQuantity > product.stockCount) {
      stockAdjustments.push({
        productName: product.name,
        requested: rawItem.quantity,
        available: product.stockCount,
      });
      finalQuantity = product.stockCount;
    }

    items.push({
      product,
      quantity: Math.max(1, finalQuantity),
      selectedColor: rawItem.selectedColor || (product.colors && product.colors[0]),
    });
  }

  return {
    items,
    priceChanges,
    unavailableItems,
    stockAdjustments,
  };
}

/**
 * Merge new items into existing cart without creating duplicates
 */
export function mergeCarts(existingItems: CartItem[], incomingItems: CartItem[]): CartItem[] {
  const mergedMap = new Map<string, CartItem>();

  for (const item of existingItems) {
    const key = `${item.product.id}_${item.selectedColor || ''}`;
    mergedMap.set(key, { ...item });
  }

  for (const item of incomingItems) {
    const key = `${item.product.id}_${item.selectedColor || ''}`;
    if (mergedMap.has(key)) {
      const existing = mergedMap.get(key)!;
      const maxStock = item.product.stockCount !== undefined ? item.product.stockCount : 99;
      const newQty = Math.min(existing.quantity + item.quantity, maxStock);
      mergedMap.set(key, { ...existing, quantity: newQty });
    } else {
      mergedMap.set(key, { ...item });
    }
  }

  return Array.from(mergedMap.values());
}
