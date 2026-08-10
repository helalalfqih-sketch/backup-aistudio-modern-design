import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  getFirestore,
  collection,
  getDocs,
  addDoc,
  doc,
  setDoc,
  getDoc,
  deleteDoc,
  onSnapshot,
  query,
  orderBy,
  serverTimestamp
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import { PRODUCTS, MOCK_ORDERS } from '../data/mockData';
import { Product, OrderStatus } from '../types';

const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);

// Connect to the specific named Firestore database
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);

const PRODUCTS_COLLECTION = 'products';
const ORDERS_COLLECTION = 'orders';

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
  };
}

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errMessage = error instanceof Error ? error.message : String(error);
  const errInfo: FirestoreErrorInfo = {
    error: errMessage,
    authInfo: {},
    operationType,
    path,
  };
  console.warn(`[Firestore Notice - ${operationType} on ${path}]:`, errMessage);
  return errInfo;
}

/**
 * Validate connection to Firestore on boot
 */
async function testFirestoreConnection() {
  try {
    const timeoutPromise = new Promise((_, reject) =>
      setTimeout(() => reject(new Error('Connection timeout - client operating in local mode')), 3000)
    );
    await Promise.race([
      getDoc(doc(db, 'test', 'connection')),
      timeoutPromise
    ]);
  } catch (error) {
    console.warn('Firestore operating in offline/fallback mode:', error instanceof Error ? error.message : String(error));
  }
}
testFirestoreConnection();

/**
 * Seeds initial products into Firestore if the collection is empty.
 */
export async function seedInitialProductsIfNeeded(): Promise<Product[]> {
  try {
    const productsRef = collection(db, PRODUCTS_COLLECTION);
    const snapshot = await getDocs(productsRef);

    if (snapshot.empty) {
      console.log('Seeding initial products into Firestore...');
      const seedPromises = PRODUCTS.map((product) => {
        const docRef = doc(db, PRODUCTS_COLLECTION, product.id);
        return setDoc(docRef, product);
      });
      await Promise.all(seedPromises);

      // Seed initial orders as well if empty
      const ordersRef = collection(db, ORDERS_COLLECTION);
      const ordersSnapshot = await getDocs(ordersRef);
      if (ordersSnapshot.empty) {
        const orderPromises = MOCK_ORDERS.map((order) => {
          const docRef = doc(db, ORDERS_COLLECTION, order.id);
          return setDoc(docRef, { ...order, createdAt: serverTimestamp() });
        });
        await Promise.all(orderPromises);
      }

      return PRODUCTS;
    }

    const products: Product[] = [];
    snapshot.forEach((doc) => {
      products.push({ id: doc.id, ...doc.data() } as Product);
    });

    return products;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, PRODUCTS_COLLECTION);
    return PRODUCTS;
  }
}

/**
 * Subscribe to real-time product updates from Firestore
 */
export function subscribeToProducts(callback: (products: Product[]) => void) {
  const productsRef = collection(db, PRODUCTS_COLLECTION);

  return onSnapshot(
    productsRef,
    (snapshot) => {
      if (snapshot.empty) {
        callback(PRODUCTS);
        seedInitialProductsIfNeeded().then((prods) => {
          if (prods && prods.length > 0) callback(prods);
        }).catch(() => {});
      } else {
        let firestoreProducts: Product[] = [];
        const oldDemoIdsToDelete: string[] = [];

        snapshot.forEach((docSnapshot) => {
          const id = docSnapshot.id;
          if (id.startsWith('prod-')) {
            oldDemoIdsToDelete.push(id);
          } else {
            firestoreProducts.push({ id, ...docSnapshot.data() } as Product);
          }
        });

        // Clean up old demo products from Firestore if found
        if (oldDemoIdsToDelete.length > 0) {
          oldDemoIdsToDelete.forEach((oldId) => {
            deleteDoc(doc(db, PRODUCTS_COLLECTION, oldId)).catch(() => {});
          });
        }

        // Merge Firestore products with local PRODUCTS catalog to ensure new catalog additions are never hidden
        const existingIds = new Set(firestoreProducts.map(p => p.id));
        const missingCatalogProducts = PRODUCTS.filter(p => !existingIds.has(p.id));

        const allProducts = [...firestoreProducts, ...missingCatalogProducts];
        callback(allProducts);

        // Auto-seed missing catalog items to Firestore in the background
        if (missingCatalogProducts.length > 0) {
          Promise.all(
            missingCatalogProducts.map((prod) => {
              const docRef = doc(db, PRODUCTS_COLLECTION, prod.id);
              return setDoc(docRef, prod, { merge: true });
            })
          ).catch((err) => {
            console.warn('Error auto-syncing new products to Firestore:', err);
          });
        }
      }
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, PRODUCTS_COLLECTION);
      callback(PRODUCTS);
    }
  );
}

/**
 * Subscribe to real-time order status updates from Firestore
 */
export function subscribeToOrders(callback: (orders: OrderStatus[]) => void) {
  const ordersRef = collection(db, ORDERS_COLLECTION);

  return onSnapshot(
    ordersRef,
    (snapshot) => {
      const orders: OrderStatus[] = [];
      snapshot.forEach((docSnapshot) => {
        const data = docSnapshot.data();
        orders.push({
          id: docSnapshot.id,
          orderNumber: data.orderNumber || docSnapshot.id,
          customerName: data.customerName || '',
          phone: data.phone || '',
          governorate: data.governorate || '',
          address: data.address || '',
          items: data.items || [],
          totalPriceYER: data.totalPriceYER || 0,
          status: data.status || 'processing',
          statusLabel: data.statusLabel || 'جاري معالجة الطلب ⏳',
          date: data.date || new Date().toLocaleDateString('ar-EG'),
          paymentMethod: data.paymentMethod || 'الدفع عند الاستلام',
        } as OrderStatus);
      });
      callback(orders);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, ORDERS_COLLECTION);
      callback(MOCK_ORDERS);
    }
  );
}

/**
 * Create a new order in Firestore
 */
export async function createFirestoreOrder(orderData: Omit<OrderStatus, 'id'>): Promise<string> {
  try {
    const ordersRef = collection(db, ORDERS_COLLECTION);
    const newDoc = await addDoc(ordersRef, {
      ...orderData,
      createdAt: serverTimestamp(),
    });
    return newDoc.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, ORDERS_COLLECTION);
    throw error;
  }
}

/**
 * Save or update a product in Firestore
 */
export async function saveFirestoreProduct(product: Product): Promise<void> {
  try {
    const docRef = doc(db, PRODUCTS_COLLECTION, product.id);
    await setDoc(docRef, product, { merge: true });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `${PRODUCTS_COLLECTION}/${product.id}`);
    throw error;
  }
}

/**
 * Delete a product from Firestore
 */
export async function deleteFirestoreProduct(productId: string): Promise<void> {
  try {
    const { deleteDoc } = await import('firebase/firestore');
    const docRef = doc(db, PRODUCTS_COLLECTION, productId);
    await deleteDoc(docRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `${PRODUCTS_COLLECTION}/${productId}`);
    throw error;
  }
}

/**
 * Update an order's status in Firestore
 */
export async function updateFirestoreOrderStatus(
  orderId: string,
  status: OrderStatus['status'],
  statusLabel: string
): Promise<void> {
  try {
    const { updateDoc } = await import('firebase/firestore');
    const docRef = doc(db, ORDERS_COLLECTION, orderId);
    await updateDoc(docRef, { status, statusLabel });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `${ORDERS_COLLECTION}/${orderId}`);
    throw error;
  }
}

/**
 * Delete an order from Firestore
 */
export async function deleteFirestoreOrder(orderId: string): Promise<void> {
  try {
    const { deleteDoc } = await import('firebase/firestore');
    const docRef = doc(db, ORDERS_COLLECTION, orderId);
    await deleteDoc(docRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `${ORDERS_COLLECTION}/${orderId}`);
    throw error;
  }
}


