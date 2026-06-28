import { useState } from 'react';
import { useCartStore } from '../store/useCartStore';
import { useAuthStore } from '../store/useAuthStore';
import { apiService } from '../services/api';
import { formatCurrency } from '../utils/formatCurrency';
import { generateWhatsAppLink } from '../utils/generateWhatsAppLink';
import { X, ShoppingBag, Plus, Minus, Trash2, ArrowRight, Loader2, Lock } from 'lucide-react';

interface CartDrawerProps {
  onOpenAuth: () => void;
}

export default function CartDrawer({ onOpenAuth }: CartDrawerProps) {
  const { items, isCartOpen, setCartOpen, updateQuantity, removeItem, clearCart } = useCartStore();
  const { currentUser, gasUrl } = useAuthStore();
  const [isCheckoutLoading, setIsCheckoutLoading] = useState(false);
  const [checkoutError, setCheckoutError] = useState('');

  if (!isCartOpen) return null;

  const totalAmount = items.reduce((sum, item) => sum + item.Price * item.quantity, 0);

  const handleCheckout = async () => {
    if (!currentUser) {
      setCartOpen(false);
      onOpenAuth();
      return;
    }

    setIsCheckoutLoading(true);
    setCheckoutError('');

    try {
      // 1. Submit order details to Google Sheets (via Google Apps Script Web App)
      const orderPayload = {
        userId: currentUser.User_ID,
        items: items,
        totalAmount: totalAmount
      };

      const result = await apiService.createOrder(gasUrl, orderPayload);

      if (result && result.Order_ID) {
        // 2. Generate customized WhatsApp link & auto-redirect
        const whatsAppUrl = generateWhatsAppLink({
          orderId: result.Order_ID,
          userName: currentUser.Name,
          items: items,
          totalAmount: totalAmount
        });

        // Clear shopping cart state on successful creation
        clearCart();
        setCartOpen(false);

        // Open WhatsApp redirect
        window.open(whatsAppUrl, '_blank');
      } else {
        throw new Error("Unable to generate unique Order ID from Server.");
      }
    } catch (err: any) {
      console.error("Checkout submission failed:", err);
      setCheckoutError(err.message || "Failed to process order. Please try again.");
    } finally {
      setIsCheckoutLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop overlay */}
      <div
        className="absolute inset-0 bg-black/80 backdrop-blur-sm transition-opacity duration-300"
        onClick={() => setCartOpen(false)}
      />

      <div className="absolute inset-y-0 right-0 flex max-w-full pl-10">
        <div className="w-screen max-w-md transform transition-all duration-300">
          <div className="flex h-full flex-col border-l border-white/10 bg-[#0a0a0b] shadow-2xl">
            
            {/* Drawer Header */}
            <div className="flex items-center justify-between border-b border-white/10 px-4 py-6 sm:px-6">
              <h2 className="flex items-center gap-2 text-lg font-bold text-white font-sans">
                <ShoppingBag className="h-5 w-5 text-orange-500" />
                Keranjang Belanja
              </h2>
              <button
                type="button"
                className="rounded-lg p-1.5 text-slate-400 hover:bg-[#161618] hover:text-white transition-all cursor-pointer"
                onClick={() => setCartOpen(false)}
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            {/* Main Cart Items Body */}
            <div className="flex-1 overflow-y-auto px-4 py-6 sm:px-6">
              {items.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center">
                  <div className="rounded-full bg-[#161618] p-6 text-slate-500 mb-4 border border-white/5">
                    <ShoppingBag className="h-10 w-10 text-slate-400" />
                  </div>
                  <p className="text-base font-semibold text-white">Keranjang Anda kosong</p>
                  <p className="mt-1 text-sm text-slate-500 max-w-xs leading-relaxed">
                    Silakan lihat katalog produk kami untuk menemukan komponen dan periferal gaming terbaik.
                  </p>
                  <button
                    onClick={() => {
                      setCartOpen(false);
                      // Catalog route redirection handled in router
                    }}
                    className="mt-6 rounded-xl border border-white/10 bg-[#161618] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#1f1f22] transition-all cursor-pointer"
                  >
                    Lanjut Belanja
                  </button>
                </div>
              ) : (
                <div className="space-y-6">
                  {items.map((item) => (
                    <div
                      key={item.Product_ID}
                      className="flex items-center gap-4 rounded-xl border border-white/5 bg-[#161618]/50 p-3 hover:border-white/10 transition-colors"
                    >
                      {/* Image Thumbnail */}
                      <div className="h-16 w-16 flex-shrink-0 overflow-hidden rounded-lg bg-[#1f1f22] border border-white/5">
                        <img
                          src={item.Image_URL}
                          alt={item.Name}
                          className="h-full w-full object-cover"
                          referrerPolicy="no-referrer"
                        />
                      </div>

                      {/* Item Info and Action */}
                      <div className="flex flex-1 flex-col">
                        <span className="text-xs text-orange-500 font-semibold">{item.Category}</span>
                        <h5 className="text-sm font-medium text-white line-clamp-1">{item.Name}</h5>
                        <span className="mt-1 font-mono text-sm font-bold text-slate-300">
                          {formatCurrency(item.Price)}
                        </span>
                        
                        {/* Quantity controls */}
                        <div className="mt-2.5 flex items-center justify-between">
                          <div className="flex items-center rounded-lg border border-white/10 bg-black p-0.5">
                            <button
                              type="button"
                              onClick={() => updateQuantity(item.Product_ID, item.quantity - 1)}
                              className="p-1 rounded text-slate-400 hover:text-white hover:bg-[#161618] transition-all cursor-pointer"
                            >
                              <Minus className="h-3.5 w-3.5" />
                            </button>
                            <span className="w-8 text-center text-xs font-semibold text-white">{item.quantity}</span>
                            <button
                              type="button"
                              onClick={() => updateQuantity(item.Product_ID, item.quantity + 1)}
                              disabled={item.quantity >= item.Stock}
                              className="p-1 rounded text-slate-400 hover:text-white hover:bg-[#161618] transition-all disabled:opacity-30 cursor-pointer"
                            >
                              <Plus className="h-3.5 w-3.5" />
                            </button>
                          </div>

                          <button
                            type="button"
                            onClick={() => removeItem(item.Product_ID)}
                            className="p-1.5 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-950/20 transition-all cursor-pointer"
                            title="Hapus item"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Drawer Checkout Footer panel */}
            {items.length > 0 && (
              <div className="border-t border-white/10 bg-black/40 px-4 py-6 sm:px-6">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-slate-400">Subtotal</span>
                    <span className="font-mono text-lg font-bold text-white">{formatCurrency(totalAmount)}</span>
                  </div>
                  
                  <p className="text-xs text-slate-500 leading-relaxed">
                    Pesanan Anda akan dicatat di sistem kami dan diteruskan langsung ke WhatsApp untuk koordinasi pembayaran dan pengiriman yang aman.
                  </p>

                  {checkoutError && (
                    <div className="rounded-xl border border-rose-900/40 bg-rose-950/20 p-3 text-xs text-rose-400">
                      ⚠️ {checkoutError}
                    </div>
                  )}

                  <button
                    id="checkout-action-btn"
                    onClick={handleCheckout}
                    disabled={isCheckoutLoading}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-orange-500 px-6 py-4 text-xs font-black uppercase tracking-[0.15em] text-black hover:bg-orange-400 transition-all duration-200 active:scale-[0.99] disabled:opacity-50 shadow-xl shadow-orange-500/5 cursor-pointer"
                  >
                    {isCheckoutLoading ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Memproses Pesanan Aman...
                      </>
                    ) : !currentUser ? (
                      <>
                        <Lock className="h-4 w-4" />
                        Masuk untuk Menyelesaikan Pembayaran
                      </>
                    ) : (
                      <>
                        Pembayaran Aman & Hubungi WA
                        <ArrowRight className="h-4 w-4" />
                      </>
                    )}
                  </button>
                  <p className="text-[9px] text-center text-slate-600 mt-2 uppercase tracking-wider">pembayaran aman via integrasi whatsapp</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
