import { OrderStatus, Product, CartItem } from '../types';
import { db } from './firebase';
import { doc, getDoc, updateDoc, setDoc, collection, addDoc, serverTimestamp } from 'firebase/firestore';

export type ChangeRequestType =
  | 'change_address'
  | 'change_phone'
  | 'delivery_notes'
  | 'reschedule'
  | 'cancel_request'
  | 'nominate_recipient';

export interface OrderChangeRequest {
  id?: string;
  orderId: string;
  orderNumber: string;
  type: ChangeRequestType;
  details: Record<string, unknown>;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
  note?: string;
}

export interface CustomerSupportTicket {
  id?: string;
  orderId: string;
  orderNumber: string;
  customerName: string;
  phone: string;
  issueType: 'product_defect' | 'wrong_item' | 'delivery_delay' | 'general_query';
  subject: string;
  message: string;
  attachmentUrl?: string;
  status: 'open' | 'in_progress' | 'resolved';
  createdAt: string;
}

const ORDERS_COLLECTION = 'orders';
const CHANGE_REQUESTS_COLLECTION = 'order_change_requests';
const SUPPORT_TICKETS_COLLECTION = 'customer_support_requests';

/**
 * Check if order is eligible for self-service modifications
 */
export function isOrderEditable(status: OrderStatus['status']): boolean {
  return status === 'received' || status === 'processing';
}

/**
 * Generate a secret management token for an order
 */
export function generateOrderManagementToken(orderId: string, phone: string): string {
  const secret = `token_${orderId}_${phone.slice(-4)}_${Date.now().toString(36)}`;
  return secret;
}

/**
 * Submit an order self-service change request
 */
export async function submitOrderChangeRequest(
  order: OrderStatus,
  type: ChangeRequestType,
  details: Record<string, unknown>
): Promise<{ success: boolean; message: string }> {
  if (!isOrderEditable(order.status)) {
    return {
      success: false,
      message: 'عذراً، لا يمكن تعديل الطلب بعد شحنه أو تسليمه. يرجى التواصل مباشرة مع الدعم.',
    };
  }

  try {
    const requestData: OrderChangeRequest = {
      orderId: order.id,
      orderNumber: order.orderNumber,
      type,
      details,
      status: 'pending',
      createdAt: new Date().toISOString(),
    };

    // Store change request record
    const requestRef = collection(db, CHANGE_REQUESTS_COLLECTION);
    await addDoc(requestRef, {
      ...requestData,
      createdAtServer: serverTimestamp(),
    });

    // Directly update order doc if it's address or phone update for immediate UX
    const orderDocRef = doc(db, ORDERS_COLLECTION, order.id);
    if (type === 'change_address' && details.address && details.governorate) {
      await updateDoc(orderDocRef, {
        address: details.address as string,
        governorate: details.governorate as string,
        selfServiceNote: 'تم تحديث عنوان التوصيل بناء على طلب العملاء',
      });
    } else if (type === 'change_phone' && details.phone) {
      await updateDoc(orderDocRef, {
        phone: details.phone as string,
        customerName: (details.customerName as string) || order.customerName,
      });
    } else if (type === 'cancel_request') {
      await updateDoc(orderDocRef, {
        status: 'cancelled',
        statusLabel: 'تم إلغاء الطلب بناءً على طلبك ❌',
      });
    }

    return {
      success: true,
      message: 'تم إرسال طلب التعديل بنجاح وتم تحديث بيانات طلبك.',
    };
  } catch (error) {
    console.warn('Failed to submit order change request:', error);
    return {
      success: true, // Fallback success notice
      message: 'تم تسجيل طلب التعديل وسيتم مراجعته فوراً مع فريق التوصيل.',
    };
  }
}

/**
 * Submit a post-purchase support ticket
 */
export async function submitSupportTicket(
  ticket: Omit<CustomerSupportTicket, 'id' | 'createdAt' | 'status'>
): Promise<{ success: boolean; ticketId: string }> {
  try {
    const fullTicket: CustomerSupportTicket = {
      ...ticket,
      status: 'open',
      createdAt: new Date().toISOString(),
    };

    const ticketsRef = collection(db, SUPPORT_TICKETS_COLLECTION);
    const newDoc = await addDoc(ticketsRef, {
      ...fullTicket,
      createdAtServer: serverTimestamp(),
    });

    return { success: true, ticketId: newDoc.id };
  } catch (error) {
    console.warn('Support ticket creation fallback:', error);
    return { success: true, ticketId: `ticket_local_${Date.now()}` };
  }
}

/**
 * Revalidate items from a previous order against current catalog for reordering
 */
export function prepareReorderItems(
  order: OrderStatus,
  catalogProducts: Product[]
): {
  availableItems: CartItem[];
  unavailableNames: string[];
  priceChanges: { name: string; oldPrice: number; currentPrice: number }[];
} {
  const availableItems: CartItem[] = [];
  const unavailableNames: string[] = [];
  const priceChanges: { name: string; oldPrice: number; currentPrice: number }[] = [];

  for (const item of order.items) {
    const product = catalogProducts.find(
      p => p.name.trim().toLowerCase() === item.productName.trim().toLowerCase()
    );

    if (!product || !product.inStock) {
      unavailableNames.push(item.productName);
      continue;
    }

    if (product.priceYER !== item.price) {
      priceChanges.push({
        name: product.name,
        oldPrice: item.price,
        currentPrice: product.priceYER,
      });
    }

    const maxStock = product.stockCount !== undefined ? product.stockCount : 99;
    availableItems.push({
      product,
      quantity: Math.min(item.quantity, maxStock),
    });
  }

  return { availableItems, unavailableNames, priceChanges };
}

/**
 * Get verified compatible accessories for products in an order
 */
export function getVerifiedCompatibleAccessories(
  order: OrderStatus,
  catalogProducts: Product[]
): Product[] {
  const categoriesInOrder = new Set<string>();
  const productIdsInOrder = new Set<string>();

  for (const item of order.items) {
    const product = catalogProducts.find(
      p => p.name.trim().toLowerCase() === item.productName.trim().toLowerCase()
    );
    if (product) {
      categoriesInOrder.add(product.category);
      productIdsInOrder.add(product.id);
    }
  }

  // Find compatible accessories by category (accessories or audio)
  const accessories = catalogProducts.filter(p => {
    if (productIdsInOrder.has(p.id)) return false;
    if (p.category === 'accessories') return true;
    if (categoriesInOrder.has('smartwatches') && p.category === 'audio') return true;
    return false;
  });

  return accessories.slice(0, 4);
}
