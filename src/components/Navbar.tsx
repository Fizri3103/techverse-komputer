import { useState, FormEvent } from 'react';
import { useAuthStore } from '../store/useAuthStore';
import { useCartStore } from '../store/useCartStore';
import { ShoppingCart, LogIn, LogOut, Settings, Database, Server, RefreshCw, X, User as UserIcon, Menu, ChevronDown, ShieldAlert } from 'lucide-react';
import { Link, useNavigate, useLocation } from 'react-router-dom';

interface NavbarProps {
  onOpenAuth: () => void;
}

export default function Navbar({ onOpenAuth }: NavbarProps) {
  const { currentUser, gasUrl, setGasUrl, logout } = useAuthStore();
  const { items, setCartOpen } = useCartStore();
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isProfileDropdownOpen, setIsProfileDropdownOpen] = useState(false);
  const [tempUrl, setTempUrl] = useState(gasUrl);
  const [isSaving, setIsSaving] = useState(false);
  
  const navigate = useNavigate();
  const location = useLocation();

  const totalCartItems = items.reduce((acc, item) => acc + item.quantity, 0);

  const handleSaveSettings = (e: FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setTimeout(() => {
      setGasUrl(tempUrl);
      setIsSaving(false);
      setIsSettingsOpen(false);
      navigate(location.pathname);
    }, 500);
  };

  const isActiveRoute = (path: string) => location.pathname === path;

  const handleLogout = () => {
    logout();
    setIsProfileDropdownOpen(false);
    setIsMobileMenuOpen(false);
    navigate('/');
  };

  return (
    <>
      <header id="app-header" className="sticky top-0 z-40 w-full border-b border-gray-800 bg-black/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          
          {/* Brand Logo & Desktop Navigation */}
          <div className="flex items-center gap-8">
            <Link to="/" className="flex items-center gap-2 group" onClick={() => setIsMobileMenuOpen(false)}>
              <div className="relative flex h-8 w-8 items-center justify-center rounded-lg bg-orange-500 font-bold text-black text-xl shadow-lg shadow-orange-500/10 group-hover:scale-105 transition-transform duration-200">
                T
              </div>
              <span className="text-xl font-bold tracking-tighter text-white">
                TechVerse <span className="text-orange-500">Komputer</span>
              </span>
            </Link>

            {/* Navigation (Desktop) */}
            <nav className="hidden md:flex items-center gap-1">
              <Link
                to="/"
                className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  isActiveRoute('/') 
                    ? 'text-orange-500 bg-[#161618] border border-white/5' 
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Beranda
              </Link>
              <Link
                to="/catalog"
                className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  isActiveRoute('/catalog') 
                    ? 'text-orange-500 bg-[#161618] border border-white/5' 
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Katalog
              </Link>
              <Link
                to="/track"
                className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  isActiveRoute('/track') 
                    ? 'text-orange-500 bg-[#161618] border border-white/5' 
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Lacak Pesanan
              </Link>
              {currentUser && (
                <Link
                  to="/dashboard"
                  className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    isActiveRoute('/dashboard') 
                      ? 'text-orange-500 bg-[#161618] border border-white/5' 
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Dashboard
                </Link>
              )}
              {currentUser && currentUser.Role === 'Admin' && (
                <Link
                  to="/admin"
                  className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    isActiveRoute('/admin') 
                      ? 'text-amber-500 bg-[#161618] border border-amber-500/20' 
                      : 'text-amber-400 hover:text-amber-200'
                  }`}
                >
                  Admin
                </Link>
              )}
            </nav>
          </div>

          {/* Utility Operations & Auth */}
          <div className="flex items-center gap-3">
            
            {/* Database Mode Pill */}
            <button
              id="db-status-pill"
              onClick={() => {
                setTempUrl(gasUrl);
                setIsSettingsOpen(true);
              }}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition-all hover:scale-[1.02] ${
                gasUrl
                  ? 'bg-emerald-950/20 text-emerald-400 border-emerald-500/20'
                  : 'bg-orange-950/20 text-orange-400 border-orange-500/20'
              }`}
            >
              {gasUrl ? (
                <>
                  <Database className="h-3 w-3 animate-pulse" />
                  <span className="hidden sm:inline">Sheets Terhubung</span>
                </>
              ) : (
                <>
                  <Server className="h-3 w-3" />
                  <span className="hidden sm:inline">Mode Demo</span>
                </>
              )}
              <Settings className="h-3.5 w-3.5 ml-0.5 text-slate-500 hover:text-white" />
            </button>

            {/* Shopping Cart Trigger Button */}
            <button
              id="cart-trigger-btn"
              onClick={() => setCartOpen(true)}
              className="relative p-2 rounded-xl border border-white/10 bg-[#161618] text-slate-400 hover:bg-[#1f1f22] hover:text-white transition-all cursor-pointer"
              aria-label="Open Shopping Cart"
            >
              <ShoppingCart className="h-5 w-5" />
              {totalCartItems > 0 && (
                <span className="absolute -top-1.5 -right-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-orange-500 text-[10px] font-bold text-black ring-2 ring-[#0a0a0b]">
                  {totalCartItems}
                </span>
              )}
            </button>

            {/* User Account Dropdown/Menu */}
            {currentUser ? (
              <div className="relative">
                <button
                  id="user-profile-dropdown-btn"
                  onClick={() => setIsProfileDropdownOpen(!isProfileDropdownOpen)}
                  onBlur={() => setTimeout(() => setIsProfileDropdownOpen(false), 200)}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-xl border border-white/10 bg-[#161618] hover:bg-[#1f1f22] transition-all cursor-pointer text-left"
                >
                  <div className="w-6 h-6 rounded-full bg-gradient-to-tr from-orange-500 to-amber-200" />
                  <span className="hidden sm:inline-block text-xs font-bold text-white max-w-[100px] truncate">{currentUser.Name}</span>
                  <ChevronDown className="h-3 w-3 text-slate-400" />
                </button>

                {isProfileDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-56 rounded-xl border border-white/10 bg-[#0a0a0b] p-2 shadow-2xl z-50">
                    <div className="px-3 py-2 border-b border-white/5 mb-1.5">
                      <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">AKUN PRO ({currentUser.Role})</p>
                      <p className="text-xs font-bold text-white truncate">{currentUser.Name}</p>
                      <p className="text-[10px] text-slate-400 truncate mt-0.5">{currentUser.Email}</p>
                    </div>

                    <Link
                      to="/dashboard"
                      className="flex items-center gap-2 w-full px-3 py-2 rounded-lg text-xs font-bold text-slate-300 hover:bg-orange-500 hover:text-black transition-all"
                    >
                      <UserIcon className="h-3.5 w-3.5" />
                      Dashboard
                    </Link>

                    {currentUser.Role === 'Admin' && (
                      <Link
                        to="/admin"
                        className="flex items-center gap-2 w-full px-3 py-2 rounded-lg text-xs font-bold text-amber-400 hover:bg-amber-500 hover:text-black transition-all"
                      >
                        <ShieldAlert className="h-3.5 w-3.5" />
                        Admin
                      </Link>
                    )}

                    <button
                      onClick={handleLogout}
                      className="flex items-center gap-2 w-full px-3 py-2 rounded-lg text-xs font-bold text-rose-400 hover:bg-rose-500 hover:text-black transition-all text-left mt-1.5 pt-1.5 border-t border-white/5"
                    >
                      <LogOut className="h-3.5 w-3.5" />
                      Keluar
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <button
                id="login-modal-trigger"
                onClick={onOpenAuth}
                className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold text-black bg-orange-500 hover:bg-orange-400 active:scale-[0.98] transition-all cursor-pointer shadow-lg shadow-orange-500/10"
              >
                <LogIn className="h-4 w-4" />
                <span className="hidden sm:inline">Masuk</span>
              </button>
            )}

            {/* Hamburger menu for mobile */}
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="md:hidden p-2 rounded-xl border border-white/10 bg-[#161618] text-slate-400 hover:bg-[#1f1f22] hover:text-white transition-all cursor-pointer"
              aria-label="Toggle Menu"
            >
              {isMobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>

          </div>
        </div>

        {/* Responsive Mobile Navigation Drawer */}
        {isMobileMenuOpen && (
          <div className="md:hidden border-t border-gray-800 bg-[#0a0a0b]/95 backdrop-blur-md px-4 py-4 space-y-3 z-50">
            <Link
              to="/"
              onClick={() => setIsMobileMenuOpen(false)}
              className={`block px-4 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                isActiveRoute('/') 
                  ? 'text-orange-500 bg-[#161618] border border-white/5' 
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Beranda
            </Link>
            <Link
              to="/catalog"
              onClick={() => setIsMobileMenuOpen(false)}
              className={`block px-4 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                isActiveRoute('/catalog') 
                  ? 'text-orange-500 bg-[#161618] border border-white/5' 
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Katalog
            </Link>
            <Link
              to="/track"
              onClick={() => setIsMobileMenuOpen(false)}
              className={`block px-4 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                isActiveRoute('/track') 
                  ? 'text-orange-500 bg-[#161618] border border-white/5' 
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Lacak Pesanan
            </Link>
            {currentUser && (
              <Link
                to="/dashboard"
                onClick={() => setIsMobileMenuOpen(false)}
                className={`block px-4 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                  isActiveRoute('/dashboard') 
                    ? 'text-orange-500 bg-[#161618] border border-white/5' 
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Dashboard
              </Link>
            )}
            {currentUser && currentUser.Role === 'Admin' && (
              <Link
                to="/admin"
                onClick={() => setIsMobileMenuOpen(false)}
                className={`block px-4 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                  isActiveRoute('/admin') 
                    ? 'text-amber-500 bg-[#161618] border border-amber-500/20' 
                    : 'text-amber-400 hover:text-amber-200'
                }`}
              >
                Admin
              </Link>
            )}
            
            {currentUser ? (
              <div className="pt-4 border-t border-white/5">
                <div className="flex items-center gap-3 px-4 mb-3">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-orange-500 to-amber-200" />
                  <div>
                    <p className="text-xs font-bold text-white leading-none">{currentUser.Name}</p>
                    <p className="text-[10px] text-slate-400 mt-1 leading-none">{currentUser.Email}</p>
                  </div>
                </div>
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-2 w-full px-4 py-2.5 rounded-xl text-sm font-bold text-rose-400 hover:bg-rose-950/20 transition-all text-left"
                >
                  <LogOut className="h-4 w-4" />
                  Keluar dari Akun
                </button>
              </div>
            ) : (
              <div className="pt-2">
                <button
                  onClick={() => {
                    setIsMobileMenuOpen(false);
                    onOpenAuth();
                  }}
                  className="flex items-center justify-center gap-2 w-full px-4 py-3 rounded-xl text-sm font-bold text-black bg-orange-500 hover:bg-orange-400 transition-all shadow-lg"
                >
                  <LogIn className="h-4 w-4" />
                  Masuk ke Akun
                </button>
              </div>
            )}
          </div>
        )}
      </header>

      {/* Dynamic API Configuration Settings Modal */}
      {isSettingsOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#0a0a0b] p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div className="flex items-center gap-2">
                <Database className="h-5 w-5 text-orange-500" />
                <h3 className="text-lg font-bold text-white">Pengaturan Database</h3>
              </div>
              <button
                onClick={() => setIsSettingsOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-[#161618] hover:text-white transition-all cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveSettings} className="mt-4 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-1.5">
                  URL Web App Google Apps Script (GAS)
                </label>
                <textarea
                  rows={3}
                  value={tempUrl}
                  onChange={(e) => setTempUrl(e.target.value)}
                  placeholder="https://script.google.com/macros/s/..."
                  className="w-full rounded-xl border border-white/10 bg-[#161618] p-3 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-orange-500 transition-all font-mono"
                />
                <p className="mt-2 text-xs text-slate-500 leading-relaxed">
                  Masukkan URL Web App yang telah dideploy untuk membaca/menulis data secara real-time ke Google Sheets. Jika dikosongkan, TechVerse Komputer akan menggunakan mode demo lokal dengan performa tinggi.
                </p>
              </div>

              {/* Quick instructions indicator */}
              <div className="rounded-lg bg-[#161618] p-3 border border-white/5 text-xs text-slate-400">
                💡 Butuh bantuan menyiapkan Google Sheets dan Apps Script? Lihat petunjuk lengkap di dalam <code className="text-orange-500 font-mono">/backend/Setup.md</code>.
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => {
                    setTempUrl('');
                  }}
                  className="px-3 py-2 rounded-lg text-xs font-semibold text-rose-400 hover:bg-rose-950/20 transition-all cursor-pointer"
                >
                  Hapus (Reset Demo)
                </button>
                <button
                  type="button"
                  onClick={() => setIsSettingsOpen(false)}
                  className="px-4 py-2 rounded-lg text-xs font-semibold text-slate-400 hover:bg-[#161618] transition-all cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold text-black bg-orange-500 hover:bg-orange-400 transition-all disabled:opacity-50 cursor-pointer"
                >
                  {isSaving ? (
                    <>
                      <RefreshCw className="h-3 w-3 animate-spin" />
                      Menyimpan...
                    </>
                  ) : (
                    'Simpan Pengaturan'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
