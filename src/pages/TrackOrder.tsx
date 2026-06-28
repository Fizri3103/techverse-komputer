import React, { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { apiService } from '../services/api';
import { Order, CartItem } from '../types';
import { 
  Search, 
  Package, 
  Clock, 
  CheckCircle2, 
  AlertCircle, 
  ChevronRight, 
  HelpCircle,
  FileText,
  DollarSign,
  Calendar
} from 'lucide-react';

export default function TrackOrder() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialOrderId = searchParams.get('id') || '';
  const [orderId, setOrderId] = useState(initialOrderId);
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searched, setSearched] = useState(false);

  // Retrieve GAS URL
  const gasUrl = localStorage.getItem('techverse_gas_url') || '';

  const handleTrack = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!orderId.trim()) return;

    setLoading(true);
    setError(null);
    setSearched(true);
    setSearchParams({ id: orderId.trim() });

    try {
      const result = await apiService.trackOrder(gasUrl, orderId.trim());
      if (result) {
        setOrder(result);
      } else {
        setOrder(null);
        setError("Pesanan tidak ditemukan. Harap periksa kembali ID Pesanan Anda.");
      }
    } catch (err: any) {
      console.error(err);
      setError("Gagal menghubungi server database. Silakan coba lagi nanti.");
    } finally {
      setLoading(false);
    }
  };

  // Run automatically if there's an ID in search params on mount
  useState(() => {
    if (initialOrderId) {
      setTimeout(() => {
        handleTrack();
      }, 100);
    }
  });

  // Parse items
  let items: CartItem[] = [];
  if (order && order.Items_JSON) {
    try {
      items = JSON.parse(order.Items_JSON);
    } catch (e) {
      console.error("Error parsing items JSON", e);
    }
  }

  // Format currency
  const formatRupiah = (num: number | string) => {
    const val = typeof num === 'string' ? parseFloat(num) : num;
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0
    }).format(val);
  };

  // Format Date
  const formatDate = (dateStr: string) => {
    if (!dateStr) return "-";
    try {
      const d = new Date(dateStr);
      return d.toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      }) + ' WIB';
    } catch (e) {
      return dateStr;
    }
  };

  // Determine status step active/inactive
  const status = order?.Status || 'Pending';
  const steps = [
    { 
      name: 'Pending', 
      label: 'Menunggu Konfirmasi', 
      desc: 'Pesanan telah diterima dan sedang menunggu verifikasi pembayaran admin.', 
      icon: Clock,
      color: 'text-orange-500 bg-orange-500/10 border-orange-500/20'
    },
    { 
      name: 'Processing', 
      label: 'Sedang Diproses', 
      desc: 'Pembayaran telah dikonfirmasi. Komponen sedang dirakit, di-test, dan dipacking oleh tim teknisi.', 
      icon: Package,
      color: 'text-amber-500 bg-amber-500/10 border-amber-500/20'
    },
    { 
      name: 'Completed', 
      label: 'Selesai & Dikirim', 
      desc: 'Pesanan telah diserahkan ke kurir atau telah diterima dengan baik oleh pembeli.', 
      icon: CheckCircle2,
      color: 'text-emerald-500 bg-emerald-500/10 border-emerald-500/20'
    }
  ];

  const getStepIndex = (statusName: string) => {
    if (statusName === 'Completed') return 2;
    if (statusName === 'Processing') return 1;
    return 0;
  };

  const currentStepIdx = getStepIndex(status);

  return (
    <div id="track-order-view" className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      
      {/* Header */}
      <div className="text-center mb-10">
        <div className="inline-flex items-center gap-1.5 rounded-full border border-orange-500/20 bg-orange-950/10 px-3 py-1 text-xs font-semibold text-orange-500 backdrop-blur-sm mb-4">
          <Package className="h-3.5 w-3.5" />
          Real-time Tracker
        </div>
        <h1 className="text-3xl font-black text-white tracking-tight sm:text-4xl uppercase">
          Lacak Pesanan Komputer
        </h1>
        <p className="mt-2 text-sm text-slate-400 max-w-lg mx-auto leading-relaxed">
          Pantau status perakitan PC dan pengiriman komponen Anda langsung dari database utama TechVerse Komputer.
        </p>
      </div>

      {/* Input Form */}
      <div className="rounded-2xl border border-white/5 bg-[#161618] p-6 shadow-xl mb-8">
        <form onSubmit={handleTrack} className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-grow">
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4 text-slate-500">
              <Search className="h-4.5 w-4.5" />
            </div>
            <input
              type="text"
              id="order-id-input"
              value={orderId}
              onChange={(e) => setOrderId(e.target.value)}
              placeholder="Masukkan ID Pesanan Anda (Contoh: ORD_1719...)"
              className="w-full rounded-xl border border-white/10 bg-black/40 py-3.5 pl-11 pr-4 text-sm font-bold text-white placeholder-slate-500 focus:border-orange-500 focus:ring-1 focus:ring-orange-500 outline-none transition-all"
            />
          </div>
          <button
            type="submit"
            id="track-btn"
            disabled={loading || !orderId.trim()}
            className="rounded-xl bg-orange-500 px-6 py-3.5 text-xs font-black uppercase tracking-wider text-black hover:bg-orange-400 transition-all active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none flex items-center justify-center gap-2"
          >
            {loading ? (
              <div className="h-4 w-4 animate-spin rounded-full border-2 border-black border-t-transparent" />
            ) : (
              <Search className="h-4 w-4" />
            )}
            Lacak Pesanan
          </button>
        </form>

        <div className="mt-4 flex items-center gap-2 text-xs text-slate-500 leading-relaxed bg-black/20 p-3 rounded-lg border border-white/5">
          <HelpCircle className="h-4 w-4 text-orange-500 flex-shrink-0" />
          <span>ID Pesanan Anda tertera di struk konfirmasi WhatsApp setelah checkout. Masukkan ID tersebut untuk melihat status pengerjaan secara transparan.</span>
        </div>
      </div>

      {/* Loading state skeleton */}
      {loading && (
        <div className="animate-pulse space-y-6">
          <div className="h-28 rounded-2xl bg-[#161618] border border-white/5" />
          <div className="h-64 rounded-2xl bg-[#161618] border border-white/5" />
        </div>
      )}

      {/* Error / Not Found State */}
      {!loading && error && (
        <div className="rounded-2xl border border-red-500/10 bg-red-950/5 p-6 text-center space-y-4">
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-red-500/10 text-red-500 border border-red-500/20">
            <AlertCircle className="h-6 w-6" />
          </div>
          <h3 className="text-lg font-bold text-white uppercase">ID Pesanan Tidak Dikenal</h3>
          <p className="text-xs text-slate-400 max-w-md mx-auto leading-relaxed">
            {error} Pastikan Anda menyalin ID dengan lengkap termasuk awalan <span className="text-red-400 font-mono">ORD_</span>.
          </p>
        </div>
      )}

      {/* Order Status Display */}
      {!loading && order && (
        <div className="space-y-8 animate-fade-in">
          
          {/* Summary Banner Card */}
          <div className="rounded-2xl border border-white/5 bg-[#161618] p-6 shadow-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-slate-500">
                <span>ID Transaksi</span>
                <ChevronRight className="h-3 w-3" />
                <span className="text-orange-500 font-mono text-xs">{order.Order_ID}</span>
              </div>
              <h2 className="text-xl font-bold text-white mt-1 uppercase tracking-tight">
                Ringkasan Transaksi
              </h2>
              <div className="flex flex-wrap gap-4 mt-3 text-xs text-slate-400">
                <span className="flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5 text-orange-500" />
                  {formatDate(order.Order_Date)}
                </span>
                <span className="flex items-center gap-1.5">
                  <DollarSign className="h-3.5 w-3.5 text-orange-500" />
                  Total Belanja: <strong className="text-white">{formatRupiah(order.Total_Amount)}</strong>
                </span>
              </div>
            </div>

            {/* Status Pill Badge */}
            <div className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest border ${
              status === 'Completed' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' :
              status === 'Processing' ? 'bg-amber-500/10 text-amber-400 border-amber-500/20' :
              'bg-orange-500/10 text-orange-400 border-orange-500/20'
            }`}>
              {status === 'Completed' ? 'Selesai' :
               status === 'Processing' ? 'Diproses' : 'Pending'}
            </div>
          </div>

          {/* Stepper Progress */}
          <div className="rounded-2xl border border-white/5 bg-[#161618] p-6 sm:p-8 shadow-xl">
            <h3 className="text-sm font-black text-white uppercase tracking-wider mb-6 pb-3 border-b border-white/5 flex items-center gap-2">
              <Clock className="h-4 w-4 text-orange-500" />
              Progres Pengerjaan & Perakitan PC
            </h3>

            <div className="relative space-y-8">
              {/* Connecting vertical line */}
              <div className="absolute left-6 top-2 bottom-2 w-0.5 bg-white/5 -z-10" />

              {steps.map((step, idx) => {
                const isCurrent = idx === currentStepIdx;
                const isPassed = idx < currentStepIdx;
                const Icon = step.icon;

                return (
                  <div key={idx} className="flex items-start gap-4 group">
                    
                    {/* Step Icon Badge */}
                    <div className={`relative flex h-12 w-12 items-center justify-center rounded-full border flex-shrink-0 transition-all duration-300 ${
                      isCurrent ? step.color + ' ring-4 ring-orange-500/10 scale-110' :
                      isPassed ? 'text-emerald-500 bg-emerald-500/10 border-emerald-500/25' :
                      'text-slate-600 bg-[#0e0e10]/50 border-white/5'
                    }`}>
                      {isPassed ? (
                        <CheckCircle2 className="h-5 w-5" />
                      ) : (
                        <Icon className="h-5 w-5" />
                      )}

                      {/* Dynamic blinking ring for currently active step */}
                      {isCurrent && (
                        <div className="absolute inset-0 rounded-full animate-ping border border-orange-500/30 opacity-75 -z-10" />
                      )}
                    </div>

                    {/* Step Details */}
                    <div className="flex-grow pt-0.5">
                      <div className="flex items-center gap-2">
                        <h4 className={`text-sm font-bold uppercase tracking-tight ${
                          isCurrent ? 'text-white' :
                          isPassed ? 'text-slate-300' : 'text-slate-500'
                        }`}>
                          {step.label}
                        </h4>
                        
                        {isCurrent && (
                          <span className="rounded bg-orange-500/10 text-[9px] px-1.5 py-0.5 font-bold uppercase tracking-wider text-orange-400 border border-orange-500/15">
                            Status Terkini
                          </span>
                        )}
                      </div>
                      <p className={`mt-1 text-xs leading-relaxed ${
                        isCurrent ? 'text-slate-300 font-medium' : 'text-slate-500'
                      }`}>
                        {step.desc}
                      </p>
                    </div>

                  </div>
                );
              })}
            </div>
          </div>

          {/* Ordered items breakdown */}
          <div className="rounded-2xl border border-white/5 bg-[#161618] p-6 shadow-xl">
            <h3 className="text-sm font-black text-white uppercase tracking-wider mb-4 pb-3 border-b border-white/5 flex items-center gap-2">
              <FileText className="h-4 w-4 text-orange-500" />
              Detail Barang Pesanan
            </h3>

            {items.length > 0 ? (
              <div className="space-y-4">
                {items.map((item, idx) => (
                  <div key={idx} className="flex items-center gap-4 justify-between bg-black/20 p-3 rounded-xl border border-white/5">
                    <div className="flex items-center gap-3">
                      {item.Image_URL && (
                        <img 
                          src={item.Image_URL} 
                          alt={item.Name} 
                          className="h-10 w-10 rounded-lg object-cover border border-white/5 flex-shrink-0"
                          referrerPolicy="no-referrer"
                        />
                      )}
                      <div>
                        <h4 className="text-xs font-bold text-white line-clamp-1">{item.Name}</h4>
                        <p className="text-[10px] text-slate-500 mt-0.5">
                          Kategori: <span className="text-slate-400 font-medium">{item.Category}</span>
                        </p>
                      </div>
                    </div>

                    <div className="text-right">
                      <span className="text-xs font-mono font-bold text-slate-300 block">
                        {item.quantity} x {formatRupiah(item.Price)}
                      </span>
                      <span className="text-[10px] text-orange-500 font-mono font-semibold">
                        Subtotal: {formatRupiah(item.Price * item.quantity)}
                      </span>
                    </div>
                  </div>
                ))}

                <div className="pt-2 flex justify-between items-center text-xs font-bold border-t border-white/5 mt-4">
                  <span className="text-slate-400 uppercase tracking-wider">Subtotal Pembelian</span>
                  <span className="text-sm text-white font-mono">{formatRupiah(order.Total_Amount)}</span>
                </div>
              </div>
            ) : (
              <div className="text-center py-4 text-xs text-slate-500">
                Rincian barang pesanan tidak dapat ditampilkan.
              </div>
            )}
          </div>

        </div>
      )}

      {/* No query or searched state */}
      {!searched && !loading && (
        <div className="rounded-2xl border border-white/5 bg-[#0e0e10]/40 p-10 text-center space-y-4">
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-orange-500/5 text-orange-500 border border-orange-500/10">
            <Search className="h-6 w-6" />
          </div>
          <h3 className="text-sm font-black text-slate-400 uppercase tracking-wider">Mulai Melacak</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto leading-relaxed">
            Gunakan ID pesanan unik Anda (misalnya yang diawali dengan <code className="text-orange-400 font-mono">ORD_</code>) untuk melihat status perakitan PC secara transparan.
          </p>
        </div>
      )}

    </div>
  );
}
