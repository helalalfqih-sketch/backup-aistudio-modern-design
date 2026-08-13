import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { OrderStatus, Currency } from '../types';
import { Search, PackageCheck, X, Sparkles } from 'lucide-react';
import { OrderStatusTracker } from './OrderStatusTracker';

interface OrderTrackerModalProps {
  isOpen: boolean;
  onClose: () => void;
  allOrders: OrderStatus[];
  currency: Currency;
  initialOrderNumber?: string;
}

export const OrderTrackerModal: React.FC<OrderTrackerModalProps> = ({
  isOpen,
  onClose,
  allOrders,
  currency,
  initialOrderNumber,
}) => {
  const [orderNumInput, setOrderNumInput] = useState('');
  const [foundOrder, setFoundOrder] = useState<OrderStatus | null>(null);
  const [searched, setSearched] = useState(false);

  // Auto load order if initialOrderNumber is supplied or select first available order
  useEffect(() => {
    if (!isOpen) return;

    if (initialOrderNumber) {
      setOrderNumInput(initialOrderNumber);
      const match = allOrders.find(
        (o) => o.orderNumber.toLowerCase() === initialOrderNumber.toLowerCase() || o.id === initialOrderNumber
      );
      if (match) {
        setFoundOrder(match);
        setSearched(true);
        return;
      }
    }

    if (orderNumInput) {
      const match = allOrders.find(
        (o) => o.orderNumber.toLowerCase().includes(orderNumInput.toLowerCase().trim())
      );
      if (match) {
        setFoundOrder(match);
        setSearched(true);
      }
    } else if (allOrders.length > 0) {
      // Default auto-select the most recent order for convenient preview
      setFoundOrder(allOrders[0]);
      setOrderNumInput(allOrders[0].orderNumber);
      setSearched(true);
    }
  }, [isOpen, initialOrderNumber, allOrders]);

  if (!isOpen) return null;

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setSearched(true);

    const cleanOrderNum = orderNumInput.trim().toUpperCase();

    const match = allOrders.find((ord) => {
      return ord.orderNumber.toUpperCase().includes(cleanOrderNum) || ord.id.toUpperCase().includes(cleanOrderNum);
    });

    setFoundOrder(match || null);
  };

  const handleSelectSampleOrder = (orderNum: string) => {
    setOrderNumInput(orderNum);
    setSearched(true);
    const match = allOrders.find((o) => o.orderNumber.toUpperCase() === orderNum.toUpperCase());
    setFoundOrder(match || null);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-6 bg-black/80 backdrop-blur-md dir-rtl"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, y: 30, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 30, scale: 0.96 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            onClick={(e) => e.stopPropagation()}
            className="bg-[var(--color-surface-1)] border border-[var(--color-border-default)] text-[var(--color-text-primary)] rounded-[28px] sm:rounded-[32px] w-full max-w-xl p-5 sm:p-7 relative shadow-2xl max-h-[90vh] overflow-y-auto no-scrollbar"
          >
            {/* Header */}
            <div className="flex items-center justify-between pb-4 border-b border-[var(--color-border-default)] mb-4">
              <h3 className="text-lg sm:text-xl font-bold text-[var(--color-text-primary)] flex items-center gap-2">
                <PackageCheck className="w-6 h-6 text-[#2F6BFF]" />
                <span>تتبع الطلب والتوصيل المباشر (Order Tracker)</span>
              </h3>
              <button
                onClick={onClose}
                aria-label="إغلاق"
                className="w-8 h-8 rounded-full bg-[var(--color-surface-2)] border border-[var(--color-border-default)] flex items-center justify-center text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Quick Select Sample Orders from Mock Data */}
            {allOrders.length > 0 && (
              <div className="mb-4 bg-[var(--color-surface-2)] p-3 rounded-2xl border border-[var(--color-border-subtle)]">
                <span className="text-[11px] font-bold text-[var(--color-text-muted)] flex items-center gap-1 mb-2">
                  <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                  اختر أحد طلباتك للمعاينة السريعة (Sample Orders):
                </span>
                <div className="flex flex-wrap gap-2">
                  {allOrders.map((ord) => (
                    <button
                      key={ord.id}
                      type="button"
                      onClick={() => handleSelectSampleOrder(ord.orderNumber)}
                      className={`px-3 py-1 rounded-xl text-xs font-mono font-bold transition-all cursor-pointer ${
                        foundOrder?.orderNumber === ord.orderNumber
                          ? 'bg-[#2F6BFF] text-white shadow-sm'
                          : 'bg-[var(--color-surface-1)] border border-[var(--color-border-default)] text-[var(--color-text-secondary)] hover:border-[#2F6BFF]'
                      }`}
                    >
                      #{ord.orderNumber} ({ord.items.length} items)
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Search Form */}
            <form onSubmit={handleSearch} className="space-y-3 mb-5">
              <div>
                <label className="block text-[var(--color-text-secondary)] text-xs font-bold mb-1">
                  ابحث عن رقم طلب آخر (مثال: IND-8921)
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    required
                    value={orderNumInput}
                    onChange={(e) => setOrderNumInput(e.target.value)}
                    placeholder="IND-8921"
                    className="flex-1 h-10 bg-[var(--color-surface-2)] border border-[var(--color-border-default)] rounded-xl px-3.5 text-xs sm:text-sm text-[var(--color-text-primary)] uppercase outline-none focus:border-[#2F6BFF] transition-all font-mono"
                  />
                  <button
                    type="submit"
                    className="px-4 bg-[#2F6BFF] hover:bg-[#2458D8] text-white font-bold rounded-xl shadow-sm transition-all cursor-pointer flex items-center gap-1 text-xs"
                  >
                    <Search className="w-4 h-4" />
                    <span>تتبع</span>
                  </button>
                </div>
              </div>
            </form>

            {/* Order Status Tracker Visual Display */}
            {searched && (
              <div>
                {foundOrder ? (
                  <OrderStatusTracker
                    order={foundOrder}
                    currency={currency}
                    showQuickSummary={true}
                  />
                ) : (
                  <div className="bg-[var(--color-surface-2)] p-5 rounded-2xl border border-[var(--color-border-default)] text-center text-[var(--color-text-secondary)] text-xs space-y-2">
                    <p className="font-bold text-[var(--color-text-primary)] text-sm">لم نتمكن من العثور على هذا الطلب</p>
                    <p className="text-[var(--color-text-muted)]">تأكد من إدخال رقم الطلب بصورة صحيحة (مثال: IND-8921).</p>
                  </div>
                )}
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

