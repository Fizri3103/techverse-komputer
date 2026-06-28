import { useState, useEffect } from 'react';
import { useAuthStore } from '../store/useAuthStore';
import { apiService } from '../services/api';
import { Order, OrderedProduct } from '../types';
import { formatCurrency } from '../utils/formatCurrency';
import { Calendar, Package, TrendingUp, ShieldAlert, Loader2, ArrowRight, RefreshCw, ShoppingBag, ExternalLink } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Dashboard() {
  const { currentUser, gasUrl } = useAuthStore();
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  const fetchOrders = async () => {
    if (!currentUser) return;
    setIsLoading(true);
    setErrorMsg('');
    try {
      const data = await apiService.getOrders(gasUrl, currentUser.User_ID);
      // Sort orders descending by ID/Date
      const sorted = data.sort((a, b) => b.Order_Date.localeCompare(a.Order_Date));
      setOrders(sorted);
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || 'Gagal menyinkronkan riwayat pesanan Anda.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, [gasUrl, currentUser]);

  // If user is not authenticated, render premium Sign-In Block
  if (!currentUser) {
    return (
      <div id="unauthorized-fallback" className="mx-auto max-w-xl px-4 py-20 text-center">
        <div className="rounded-full bg-rose-950/20 p-6 text-rose-400 border border-rose-950/50 max-w-max mx-auto mb-6">
          <ShieldAlert className="h-10 w-10" />
        </div>
        <h2 className="text-2xl font-black text-white font-sans uppercase tracking-tight">Akses Riwayat Terlindungi</h2>
        <p className="mt-3 text-sm text-slate-400 leading-relaxed">
          Riwayat transaksi Anda dilindungi. Silakan masuk atau mendaftar untuk melihat konfirmasi pesanan, status pembayaran, dan nomor resi pengiriman Anda.
        </p>
        <Link
          to="/"
          className="mt-8 inline-flex items-center gap-2 rounded-xl bg-orange-500 px-6 py-3.5 text-xs font-black uppercase tracking-wider text-black hover:bg-orange-400 transition-all active:scale-[0.98] shadow-lg shadow-orange-500/10"
        >
          Kembali ke Beranda
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    );
  }

  // Calculate stats
  const totalSpent = orders.reduce((sum, order) => {
    const amt = typeof order.Total_Amount === 'string' ? parseFloat(order.Total_Amount) : order.Total_Amount;
    return sum + amt;
  }, 0);

  const getStatusBadgeClass = (status: string) => {
    if (status === 'Completed' || status === 'Success') {
      return 'bg-emerald-950/40 text-emerald-400 border-emerald-500/20';
    }
    return 'bg-orange-950/40 text-orange-400 border-orange-500/20 animate-pulse';
  };

  // Safe parse JSON items
  const parseOrderedItems = (jsonString: string): OrderedProduct[] => {
    try {
      return JSON.parse(jsonString);
    } catch (e) {
      console.error('Error parsing order items json', e);
      return [];
    }
  };

  return (
    <div id="dashboard-view" className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      
      {/* Header Profile Summary */}
      <div className="rounded-2xl border border-white/5 bg-[#161618] p-6 mb-8 backdrop-blur-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <span className="text-xs font-bold text-orange-500 uppercase tracking-widest">
              {currentUser.Role === 'Admin' ? 'Portal Administrator' : 'Portal Pelanggan'}
            </span>
            <h1 className="text-2xl sm:text-3xl font-black text-white mt-1 font-sans">{currentUser.Name}</h1>
            <div className="mt-2 flex flex-wrap gap-x-6 gap-y-2 text-xs text-slate-500">
              <span>Email: <strong className="text-slate-300">{currentUser.Email}</strong></span>
              <span>Kontak WhatsApp: <strong className="text-slate-300">{currentUser.Phone}</strong></span>
              <span>ID Pelanggan: <strong className="text-orange-500 font-mono">{currentUser.User_ID}</strong></span>
            </div>
          </div>

          <button
            onClick={fetchOrders}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-white/10 bg-[#0a0a0b] hover:bg-[#1f1f22] hover:text-white transition-all text-xs font-semibold text-slate-400 cursor-pointer self-start md:self-center"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Sinkronkan Riwayat
          </button>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        
        {/* Metric 1 */}
        <div className="rounded-xl border border-white/5 bg-[#161618] p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-500 font-bold uppercase tracking-wider">Total Belanja</span>
            <TrendingUp className="h-4 w-4 text-orange-500" />
          </div>
          <span className="block mt-2 font-mono text-xl sm:text-2xl font-black text-white tracking-tight">
            {formatCurrency(totalSpent)}
          </span>
        </div>

        {/* Metric 2 */}
        <div className="rounded-xl border border-white/5 bg-[#161618] p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-500 font-bold uppercase tracking-wider">Pesanan Selesai</span>
            <CheckCircleIcon className="h-4 w-4 text-emerald-500" />
          </div>
          <span className="block mt-2 text-xl sm:text-2xl font-black text-white tracking-tight">
            {orders.filter(o => o.Status === 'Completed').length} / {orders.length}
          </span>
        </div>

        {/* Metric 3 */}
        <div className="rounded-xl border border-white/5 bg-[#161618] p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-500 font-bold uppercase tracking-wider">Menunggu Verifikasi</span>
            <Loader2 className="h-4 w-4 text-orange-500" />
          </div>
          <span className="block mt-2 text-xl sm:text-2xl font-black text-white tracking-tight text-orange-400 animate-pulse">
            {orders.filter(o => o.Status === 'Pending').length} Pesanan
          </span>
        </div>
      </div>

      {/* Orders History Ledger */}
      <h2 className="text-lg font-black text-white font-sans uppercase tracking-tight mb-4 flex items-center gap-2">
        <Package className="h-5 w-5 text-orange-500" />
        Log Manifest Pesanan
      </h2>

      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <Loader2 className="h-10 w-10 text-orange-500 animate-spin mb-4" />
          <p className="text-sm text-slate-400 font-semibold uppercase tracking-wider">Menyinkronkan data riwayat pesanan...</p>
        </div>
      ) : errorMsg ? (
        <div className="rounded-xl border border-rose-950 bg-rose-950/20 p-6 text-center max-w-md mx-auto my-10">
          <p className="text-sm text-rose-400">{errorMsg}</p>
          <button
            onClick={fetchOrders}
            className="mt-4 px-4 py-2 text-xs font-semibold rounded-lg bg-[#161618] border border-white/10 text-white hover:bg-[#1f1f22] transition-all cursor-pointer"
          >
            Hubungkan Kembali
          </button>
        </div>
      ) : orders.length === 0 ? (
        <div className="rounded-2xl border border-white/5 bg-[#161618]/30 p-12 text-center">
          <ShoppingBag className="h-10 w-10 text-slate-500 mx-auto mb-4" />
          <h3 className="text-base font-bold text-white uppercase tracking-tight">Tidak Ada Riwayat Pesanan</h3>
          <p className="mt-1 text-sm text-slate-500 max-w-sm mx-auto leading-relaxed">
            Anda belum melakukan pembelian produk apapun. Selesaikan pembayaran dari keranjang belanja Anda untuk mencatat pesanan pertama Anda.
          </p>
          <Link
            to="/catalog"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-orange-500 px-5 py-2.5 text-xs font-black uppercase tracking-wider text-black hover:bg-orange-400 transition-all cursor-pointer shadow-lg shadow-orange-500/10"
          >
            Jelajahi Katalog Produk
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          {orders.map((order) => {
            const items = parseOrderedItems(order.Items_JSON);
            const formattedDate = new Date(order.Order_Date).toLocaleDateString('id-ID', {
              day: 'numeric',
              month: 'short',
              year: 'numeric',
              hour: '2-digit',
              minute: '2-digit'
            });

            return (
              <div
                key={order.Order_ID}
                className="rounded-xl border border-white/5 bg-[#161618] overflow-hidden"
              >
                {/* Order Header bar */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#0a0a0b]/60 p-4 border-b border-white/5">
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                    <span className="font-mono text-sm font-bold text-orange-500">
                      {order.Order_ID}
                    </span>
                    <span className="flex items-center gap-1 text-xs text-slate-500 font-semibold tracking-wider">
                      <Calendar className="h-3 w-3" />
                      {formattedDate}
                    </span>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className={`rounded-md border px-2.5 py-0.5 text-xs font-bold ${getStatusBadgeClass(order.Status)}`}>
                      {order.Status}
                    </span>
                    
                    <a
                      href={`https://wa.me/6281234567890`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1 text-xs text-orange-500 hover:text-orange-400 transition-colors font-bold tracking-wider"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                      <span className="hidden sm:inline">BANTUAN</span>
                    </a>
                  </div>
                </div>

                {/* Items detail list */}
                <div className="p-4 sm:p-5">
                  <div className="divide-y divide-white/5">
                    {items.map((item, idx) => (
                      <div key={idx} className="flex items-center justify-between py-3 first:pt-0 last:pb-0">
                        <div className="flex items-center gap-3">
                          <span className="text-xs font-bold text-slate-500 font-mono w-5">
                            {item.quantity}x
                          </span>
                          <span className="text-sm font-medium text-white">{item.Name}</span>
                        </div>
                        <span className="font-mono text-sm font-semibold text-slate-300">
                          {formatCurrency(item.Price * item.quantity)}
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* Order Total aggregate summary */}
                  <div className="mt-5 pt-4 border-t border-white/5 flex justify-between items-center">
                    <span className="text-xs text-slate-500 font-bold uppercase tracking-wider">Total Pembayaran</span>
                    <span className="font-mono text-base font-black text-white">
                      {formatCurrency(order.Total_Amount)}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// Inline fallback icon helper
function CheckCircleIcon(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="12" cy="12" r="10" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  );
}
