import { useState, FormEvent } from 'react';
import { useAuthStore } from '../store/useAuthStore';
import { apiService } from '../services/api';
import { X, Mail, Lock, User, Phone, Loader2, ArrowRight } from 'lucide-react';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function AuthModal({ isOpen, onClose }: AuthModalProps) {
  const { gasUrl, setCurrentUser } = useAuthStore();
  const [activeTab, setActiveTab] = useState<'login' | 'register'>('login');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  
  // Form fields
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');

  if (!isOpen) return null;

  const handleAuthSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMsg('');

    // Common validations
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      setErrorMsg("Format email tidak valid. Pastikan menggunakan format nama@domain.com.");
      setIsLoading(false);
      return;
    }

    if (password.length < 4) {
      setErrorMsg("Password terlalu pendek. Gunakan minimal 4 karakter.");
      setIsLoading(false);
      return;
    }

    try {
      if (activeTab === 'login') {
        const user = await apiService.login(gasUrl, { email: email.trim(), password });
        setCurrentUser(user);
        if (user.Role === 'Admin') {
          try {
            await apiService.addActivityLog(gasUrl, {
              action: "Admin Login",
              performedBy: user.Email,
              details: "Sukses masuk ke panel administrator melalui modal otorisasi."
            });
          } catch (logErr) {
            console.error("Failed to log admin login:", logErr);
          }
        }
        onClose();
        resetForms();
      } else {
        if (!name.trim() || !email.trim() || !password || !phone.trim()) {
          throw new Error("Silakan isi semua kolom yang diperlukan.");
        }
        
        if (name.trim().length < 2) {
          throw new Error("Nama lengkap terlalu pendek (minimal 2 karakter).");
        }

        // Phone digit check (numbers only, allow optional + at start)
        const phoneClean = phone.trim();
        const phoneRegex = /^\+?[0-9]{9,15}$/;
        if (!phoneRegex.test(phoneClean)) {
          throw new Error("Nomor telepon tidak valid. Masukkan hanya angka (minimal 9 sampai 15 digit).");
        }

        const user = await apiService.register(gasUrl, { 
          name: name.trim(), 
          email: email.trim().toLowerCase(), 
          password, 
          phone: phoneClean 
        });
        setCurrentUser(user);
        onClose();
        resetForms();
      }
    } catch (err: any) {
      console.error("Auth Failure:", err);
      setErrorMsg(err.message || "Autentikasi gagal. Silakan periksa kembali email dan password.");
    } finally {
      setIsLoading(false);
    }
  };

  const resetForms = () => {
    setEmail('');
    setPassword('');
    setName('');
    setPhone('');
    setErrorMsg('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm animate-fade-in">
      {/* Modal Box */}
      <div className="relative w-full max-w-md overflow-hidden rounded-2xl border border-white/10 bg-[#0a0a0b] shadow-2xl">
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1 rounded-lg text-slate-400 hover:bg-[#161618] hover:text-white transition-all cursor-pointer"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="p-6 sm:p-8">
          {/* Header Title */}
          <div className="text-center mb-6">
            <h3 className="text-2xl font-bold text-white tracking-tight">
              {activeTab === 'login' ? 'Masuk ke TechVerse' : 'Buat Akun Baru'}
            </h3>
            <p className="mt-1.5 text-xs text-slate-500">
              {activeTab === 'login' 
                ? 'Akses pesanan produk Anda dan histori riwayat transaksi lengkap.' 
                : 'Gabung bersama kami untuk berbelanja periferal dan komponen komputer premium.'}
            </p>
          </div>

          {/* Tab Selector */}
          <div className="flex rounded-lg bg-black/40 p-1 border border-white/5 mb-6">
            <button
              onClick={() => {
                setActiveTab('login');
                setErrorMsg('');
              }}
              className={`flex-1 py-2 text-xs font-semibold rounded-md transition-all cursor-pointer ${
                activeTab === 'login' 
                  ? 'bg-[#161618] text-orange-500 font-bold border border-white/5 shadow' 
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Masuk
            </button>
            <button
              onClick={() => {
                setActiveTab('register');
                setErrorMsg('');
              }}
              className={`flex-1 py-2 text-xs font-semibold rounded-md transition-all cursor-pointer ${
                activeTab === 'register' 
                  ? 'bg-[#161618] text-orange-500 font-bold border border-white/5 shadow' 
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Daftar
            </button>
          </div>

          {/* Form Action */}
          <form onSubmit={handleAuthSubmit} className="space-y-4">
            {activeTab === 'register' && (
              <>
                {/* Name field */}
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">Nama Lengkap</label>
                  <div className="relative">
                    <User className="absolute top-3 left-3 h-4 w-4 text-slate-600" />
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="contoh: Alex Mercer"
                      className="w-full rounded-xl border border-white/10 bg-black/40 py-2.5 pl-10 pr-4 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-orange-500 transition-all"
                    />
                  </div>
                </div>

                {/* Phone Field */}
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">Nomor Telepon WhatsApp</label>
                  <div className="relative">
                    <Phone className="absolute top-3 left-3 h-4 w-4 text-slate-600" />
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="contoh: 08123456789"
                      className="w-full rounded-xl border border-white/10 bg-black/40 py-2.5 pl-10 pr-4 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-orange-500 transition-all"
                    />
                  </div>
                </div>
              </>
            )}

            {/* Email field */}
            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1">Alamat Email</label>
              <div className="relative">
                <Mail className="absolute top-3 left-3 h-4 w-4 text-slate-600" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nama@domain.com"
                  className="w-full rounded-xl border border-white/10 bg-black/40 py-2.5 pl-10 pr-4 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-orange-500 transition-all"
                />
              </div>
            </div>

            {/* Password field */}
            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1">Password Akun</label>
              <div className="relative">
                <Lock className="absolute top-3 left-3 h-4 w-4 text-slate-600" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-white/10 bg-black/40 py-2.5 pl-10 pr-4 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-orange-500 transition-all"
                />
              </div>
            </div>

            {errorMsg && (
              <div className="rounded-xl border border-rose-950 bg-rose-950/20 p-3 text-xs text-rose-400 leading-relaxed">
                ⚠️ {errorMsg}
              </div>
            )}

            {/* Submit Button */}
            <button
              id="auth-submit-btn"
              type="submit"
              disabled={isLoading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-orange-500 py-3 text-sm font-semibold text-black hover:bg-orange-400 transition-all duration-200 active:scale-[0.98] disabled:opacity-50 cursor-pointer shadow-lg shadow-orange-500/10"
            >
              {isLoading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Mohon tunggu...
                </>
              ) : (
                <>
                  {activeTab === 'login' ? 'Masuk' : 'Daftar Akun'}
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
