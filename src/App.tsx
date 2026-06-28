import { useState } from 'react';
import { HashRouter as Router, Routes, Route, Navigate, Link } from 'react-router-dom';
import Navbar from './components/Navbar';
import CartDrawer from './components/CartDrawer';
import AuthModal from './components/AuthModal';
import Home from './pages/Home';
import Catalog from './pages/Catalog';
import Dashboard from './pages/Dashboard';
import ProductDetail from './pages/ProductDetail';
import AdminDashboard from './pages/AdminDashboard';
import TrackOrder from './pages/TrackOrder';
import { Cpu, Terminal, ShieldCheck, Heart } from 'lucide-react';

export default function App() {
  const [isAuthOpen, setIsAuthOpen] = useState(false);

  return (
    <Router>
      <div className="flex min-h-screen flex-col bg-[#0a0a0b] text-slate-300 font-sans antialiased selection:bg-orange-500 selection:text-black">
        
        {/* Navigation bar with Auth handler */}
        <Navbar onOpenAuth={() => setIsAuthOpen(true)} />

        {/* Global Cart Slide-out Drawer */}
        <CartDrawer onOpenAuth={() => setIsAuthOpen(true)} />

        {/* Global Authentication Modal (Login / Registration) */}
        <AuthModal isOpen={isAuthOpen} onClose={() => setIsAuthOpen(false)} />

        {/* Main Routed Content Area */}
        <main className="flex-grow">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/catalog" element={<Catalog />} />
            <Route path="/product/:id" element={<ProductDetail />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/track" element={<TrackOrder />} />
            {/* Fallback routing */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>

        {/* Premium Dark Glassmorphic Footer */}
        <footer className="mt-auto border-t border-white/5 bg-[#0a0a0b]/90 pt-16 pb-12 backdrop-blur-md">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12">
              
              {/* Brand and Description (Col span 5) */}
              <div className="md:col-span-5 space-y-4">
                <div className="flex items-center gap-2">
                  <div className="relative flex h-8 w-8 items-center justify-center rounded-lg bg-orange-500 font-bold text-black text-xl shadow-lg shadow-orange-500/10">
                    T
                  </div>
                  <span className="text-xl font-black text-white tracking-tight uppercase">
                    TechVerse <span className="text-orange-500">Komputer</span>
                  </span>
                </div>
                <p className="text-xs text-slate-400 max-w-sm leading-relaxed">
                  Penyedia perangkat komputer, komponen PC rakitan premium, dan gaming gear kelas dunia bergaransi resmi. Kami siap menghadirkan setup impian terbaik Anda.
                </p>
                <div className="flex items-center gap-2 pt-2">
                  <span className="rounded bg-orange-950/20 px-2.5 py-1 text-[10px] font-bold text-orange-500 border border-orange-500/15 uppercase tracking-wider">
                    Google Sheets Sync
                  </span>
                  <span className="rounded bg-white/5 px-2.5 py-1 text-[10px] font-bold text-slate-400 border border-white/5 uppercase tracking-wider">
                    v1.2.0 Active
                  </span>
                </div>
              </div>

              {/* Navigation Links (Col span 3) */}
              <div className="md:col-span-3 space-y-4">
                <h4 className="text-xs font-black uppercase text-white tracking-wider">Navigasi Toko</h4>
                <ul className="space-y-2 text-xs font-semibold text-slate-400">
                  <li>
                    <Link to="/" className="hover:text-orange-500 transition-colors">Beranda Utama</Link>
                  </li>
                  <li>
                    <Link to="/catalog" className="hover:text-orange-500 transition-colors">Katalog Produk</Link>
                  </li>
                  <li>
                    <Link to="/track" className="hover:text-orange-500 transition-colors">Lacak Pesanan</Link>
                  </li>
                  <li>
                    <Link to="/dashboard" className="hover:text-orange-500 transition-colors">Dashboard & Transaksi</Link>
                  </li>
                </ul>
              </div>

              {/* Category Shortcuts (Col span 2) */}
              <div className="md:col-span-2 space-y-4">
                <h4 className="text-xs font-black uppercase text-white tracking-wider">Kategori Populer</h4>
                <ul className="space-y-2 text-xs font-semibold text-slate-400">
                  <li>
                    <Link to="/catalog" className="hover:text-orange-500 transition-colors">Keyboard</Link>
                  </li>
                  <li>
                    <Link to="/catalog" className="hover:text-orange-500 transition-colors">Mouse Gaming</Link>
                  </li>
                  <li>
                    <Link to="/catalog" className="hover:text-orange-500 transition-colors">Monitor LED</Link>
                  </li>
                </ul>
              </div>

              {/* Support & Hub (Col span 2) */}
              <div className="md:col-span-2 space-y-4">
                <h4 className="text-xs font-black uppercase text-white tracking-wider">Layanan Bantuan</h4>
                <ul className="space-y-2 text-xs font-semibold text-slate-400">
                  <li>
                    <a href="https://t.me/aldygaul" target="_blank" rel="noreferrer" className="hover:text-orange-500 transition-colors flex items-center gap-1">
                      <span>Customer Support</span>
                    </a>
                  </li>
                  <li>
                    <span className="text-slate-600 block text-[10px] leading-snug">Waktu Layanan:<br/>Setiap Hari 24 Jam</span>
                  </li>
                </ul>
              </div>

            </div>

            {/* Bottom Credit rail */}
            <div className="mt-8 border-t border-white/5 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-[10px] text-slate-500">
              <span className="flex items-center gap-1.5 font-mono">
                <Terminal className="h-3.5 w-3.5 text-slate-600" />
                TECHVERSE KOMPUTER — HAK CIPTA © {new Date().getFullYear()} ALL RIGHTS RESERVED.
              </span>
              <span className="flex items-center gap-1 font-semibold">
                Dibuat dengan <Heart className="h-3 w-3 text-orange-500 fill-orange-500 animate-pulse" /> untuk performa terbaik Anda.
              </span>
            </div>
          </div>
        </footer>

      </div>
    </Router>
  );
}

