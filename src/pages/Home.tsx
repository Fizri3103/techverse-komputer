import { Link } from 'react-router-dom';
import { 
  ShieldCheck, 
  Cpu, 
  Smartphone, 
  LayoutGrid, 
  CheckCircle, 
  Monitor, 
  Keyboard, 
  MapPin, 
  Clock, 
  MessageSquare, 
  Award, 
  Zap, 
  ArrowRight, 
  Wrench 
} from 'lucide-react';

export default function Home() {
  const scrollToSection = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div id="home-view" className="relative overflow-hidden bg-[#0a0a0b] text-slate-200">
      
      {/* Background Ambience Accent Lights */}
      <div className="absolute top-1/4 left-1/2 -z-10 h-96 w-96 -translate-x-1/2 rounded-full bg-orange-500/5 blur-[120px]" />
      <div className="absolute top-1/2 right-10 -z-10 h-80 w-80 rounded-full bg-orange-500/5 blur-[100px]" />

      {/* Hero Header Section */}
      <section className="mx-auto max-w-7xl px-4 pt-16 pb-20 sm:px-6 lg:px-8 lg:pt-24 lg:pb-32">
        <div className="flex flex-col items-center text-center">
          
          {/* Decoupled Label Badge */}
          <div className="inline-flex items-center gap-1.5 rounded-full border border-orange-500/20 bg-orange-950/10 px-3.5 py-1 text-xs font-semibold text-orange-500 backdrop-blur-sm">
            <Award className="h-3.5 w-3.5 text-orange-500" />
            Pusat Perangkat Komputer & Gaming Elit
          </div>

          <h1 className="mt-6 font-sans text-4xl font-black tracking-tighter text-white sm:text-5xl md:text-6xl max-w-4xl leading-tight">
            Bangun PC Impian Anda Dengan <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-400 to-amber-300 italic">Performa Tanpa Batas</span>
          </h1>
          
          <p className="mt-4 text-base sm:text-lg text-slate-400 max-w-2xl leading-relaxed">
            Selamat datang di <span className="text-orange-400 font-bold">TechVerse Komputer</span>. Kami menyediakan komputer rakitan kustom, komponen perangkat keras (hardware) kelas enthusiast, serta gaming gear terlengkap dengan jaminan garansi resmi 100%.
          </p>

          <div className="mt-10 flex flex-col sm:flex-row gap-4">
            <Link
              to="/catalog"
              className="flex items-center justify-center gap-2 rounded-xl bg-orange-500 px-6 py-3.5 text-xs font-black uppercase tracking-wider text-black hover:bg-orange-400 transition-all active:scale-[0.98] shadow-lg shadow-orange-500/10"
            >
              <LayoutGrid className="h-4 w-4" />
              Jelajahi Katalog
            </Link>
            <button
              onClick={() => scrollToSection('contact-info')}
              className="flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-[#161618] px-6 py-3.5 text-xs font-bold uppercase tracking-wider text-slate-300 hover:text-white hover:bg-[#1f1f22] transition-all"
            >
              <MapPin className="h-4 w-4" />
              Hubungi & Lokasi Toko
            </button>
          </div>
        </div>
      </section>

      {/* Featured Collections / Categories */}
      <section className="border-t border-white/5 bg-[#0e0e10]/30 py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          
          <div className="text-center max-w-3xl mx-auto mb-12">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white font-sans uppercase">
              Kategori Unggulan Kami
            </h2>
            <p className="mt-3 text-sm text-slate-400 leading-relaxed">
              Temukan berbagai produk pilihan berkinerja tinggi untuk mendukung kebutuhan komputasi harian, desain profesional, hingga gaming kompetitif Anda.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
            
            {/* Category 1 */}
            <div className="flex flex-col rounded-2xl border border-white/5 bg-[#161618] p-6 hover:border-orange-500/30 transition-all group">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-orange-500/10 text-orange-500 border border-orange-500/20 group-hover:scale-110 transition-transform duration-200">
                <Cpu className="h-6 w-6" />
              </div>
              <h3 className="mt-5 text-lg font-bold text-white uppercase tracking-tight">PC Rakitan Kustom</h3>
              <p className="mt-2 text-sm text-slate-400 leading-relaxed flex-grow">
                Rakit PC Gaming, Editing, atau Office sesuai budget dengan komponen terbaik. Semua rakitan melewati uji kestabilan (stress test) sebelum dikirim.
              </p>
              <Link to="/catalog" className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-orange-500 hover:text-orange-400">
                Lihat Koleksi <ArrowRight className="h-3 w-3" />
              </Link>
            </div>

            {/* Category 2 */}
            <div className="flex flex-col rounded-2xl border border-white/5 bg-[#161618] p-6 hover:border-orange-500/30 transition-all group">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-orange-500/10 text-orange-500 border border-orange-500/20 group-hover:scale-110 transition-transform duration-200">
                <Monitor className="h-6 w-6" />
              </div>
              <h3 className="mt-5 text-lg font-bold text-white uppercase tracking-tight">Komponen Inti PC</h3>
              <p className="mt-2 text-sm text-slate-400 leading-relaxed flex-grow">
                Pilihan kartu grafis (VGA), prosesor, motherboard, RAM, serta media penyimpanan SSD NVMe berkecepatan tinggi dari merek ternama di dunia.
              </p>
              <Link to="/catalog" className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-orange-500 hover:text-orange-400">
                Cari Hardware <ArrowRight className="h-3 w-3" />
              </Link>
            </div>

            {/* Category 3 */}
            <div className="flex flex-col rounded-2xl border border-white/5 bg-[#161618] p-6 hover:border-orange-500/30 transition-all group">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-orange-500/10 text-orange-500 border border-orange-500/20 group-hover:scale-110 transition-transform duration-200">
                <Keyboard className="h-6 w-6" />
              </div>
              <h3 className="mt-5 text-lg font-bold text-white uppercase tracking-tight">Gaming Gear & Aksesoris</h3>
              <p className="mt-2 text-sm text-slate-400 leading-relaxed flex-grow">
                Tingkatkan kenyamanan setup Anda dengan mechanical keyboard, mouse gaming super presisi, headset surround sound, dan monitor refresh rate tinggi.
              </p>
              <Link to="/catalog" className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-orange-500 hover:text-orange-400">
                Beli Aksesoris <ArrowRight className="h-3 w-3" />
              </Link>
            </div>

          </div>
        </div>
      </section>

      {/* Business Advantages / Why Us */}
      <section className="border-t border-white/5 py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-2xl sm:text-3xl font-black text-white uppercase tracking-tight font-sans leading-snug">
                Mengapa Harus Belanja di <span className="text-orange-500">TechVerse Komputer</span>?
              </h2>
              <p className="mt-4 text-sm sm:text-base text-slate-400 leading-relaxed">
                Kami berkomitmen memberikan pengalaman berbelanja terbaik, aman, dan memuaskan bagi seluruh pencari setup performa tinggi di Indonesia.
              </p>

              <div className="mt-8 space-y-5">
                <div className="flex items-start gap-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-orange-500/10 border border-orange-500/20 text-orange-500 mt-0.5 flex-shrink-0">
                    <ShieldCheck className="h-4.5 w-4.5" />
                  </div>
                  <div>
                    <span className="font-bold text-white text-sm block">Produk Original & Garansi Resmi</span>
                    <span className="text-xs text-slate-400 leading-relaxed">Seluruh barang yang kami jual dijamin 100% original dan dilengkapi garansi resmi distributor Indonesia untuk kenyamanan jangka panjang.</span>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-orange-500/10 border border-orange-500/20 text-orange-500 mt-0.5 flex-shrink-0">
                    <Wrench className="h-4.5 w-4.5" />
                  </div>
                  <div>
                    <span className="font-bold text-white text-sm block">Rakit PC & Cable Management Profesional</span>
                    <span className="text-xs text-slate-400 leading-relaxed">Tim teknisi ahli kami memastikan rakitan PC rapi, sirkulasi udara optimal, serta lulus pengujian performa tinggi (benchmark & stress test).</span>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-orange-500/10 border border-orange-500/20 text-orange-500 mt-0.5 flex-shrink-0">
                    <Smartphone className="h-4.5 w-4.5" />
                  </div>
                  <div>
                    <span className="font-bold text-white text-sm block">Integrasi Konfirmasi WhatsApp Instan</span>
                    <span className="text-xs text-slate-400 leading-relaxed">Nikmati kemudahan berbelanja tanpa repot. Setelah checkout, sistem akan otomatis menyiapkan nota tagihan yang langsung terhubung ke WhatsApp CS kami.</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Simulated Interactive Quality Check Panel */}
            <div className="rounded-2xl border border-white/10 bg-[#161618] p-6 sm:p-8 space-y-6">
              <div className="flex items-center justify-between border-b border-white/5 pb-4">
                <div className="flex items-center gap-2">
                  <Zap className="h-5 w-5 text-orange-500" />
                  <span className="text-sm text-white font-bold uppercase tracking-wider">QC & Garansi TechVerse</span>
                </div>
                <span className="rounded-full bg-emerald-950/20 px-2.5 py-1 text-[10px] font-black text-emerald-400 border border-emerald-500/20 uppercase tracking-widest">
                  Active Support
                </span>
              </div>

              <div className="space-y-4 text-xs leading-relaxed text-slate-400">
                <div className="p-3.5 rounded-xl bg-black/30 border border-white/5">
                  <p className="font-bold text-white mb-1 flex items-center gap-1.5">
                    <CheckCircle className="h-4 w-4 text-orange-500" />
                    Garansi Pengiriman Aman
                  </p>
                  <p className="text-slate-400">Setiap pengiriman luar kota dilengkapi dengan packing kayu ekstra tebal dan asuransi penuh tanpa biaya tambahan tersembunyi.</p>
                </div>

                <div className="p-3.5 rounded-xl bg-black/30 border border-white/5">
                  <p className="font-bold text-white mb-1 flex items-center gap-1.5">
                    <CheckCircle className="h-4 w-4 text-orange-500" />
                    Konsultasi Spesifikasi Gratis
                  </p>
                  <p className="text-slate-400">Bingung memilih part? Layanan obrolan WhatsApp kami siap membantu mencocokkan kompabilitas RAM, prosesor, dan kartu grafis secara gratis.</p>
                </div>
              </div>

              <div className="pt-2">
                <Link
                  to="/catalog"
                  className="flex items-center justify-center gap-2 w-full rounded-xl bg-orange-500 py-3 text-xs font-bold uppercase tracking-wider text-black hover:bg-orange-400 transition-all"
                >
                  Belanja Sekarang
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* About Us (Tentang Kami) - Guest viewable content */}
      <section id="about-us" className="border-t border-white/5 bg-[#0e0e10]/20 py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto text-center space-y-6">
            <h2 className="text-2xl sm:text-3xl font-black text-white uppercase tracking-tight font-sans">
              Tentang Kami
            </h2>
            <div className="h-1 w-12 bg-orange-500 mx-auto rounded" />
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed text-center">
              TechVerse Komputer didirikan dengan visi untuk menyediakan akses mudah dan tepercaya terhadap perangkat keras IT berperforma tinggi. Kami memahami bahwa sebuah komputer bukanlah sekadar alat kerja biasa, melainkan media kreativitas, hiburan, dan penopang produktivitas digital masa kini.
            </p>
            <p className="text-xs sm:text-sm text-slate-400 leading-relaxed text-center">
              Kami selalu berfokus pada kepuasan pelanggan, menghadirkan transparansi harga, serta memberikan edukasi spesifikasi komponen yang jujur demi membantu Anda mendapatkan hasil rakitan terbaik yang tahan lama.
            </p>
          </div>
        </div>
      </section>

      {/* Store Information (Lokasi & Jam Kerja) */}
      <section id="contact-info" className="border-t border-white/5 bg-black/40 py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-10 items-stretch">
            
            {/* Operational Info Card */}
            <div className="rounded-2xl border border-white/5 bg-[#161618] p-6 sm:p-8 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2 mb-4">
                  <Clock className="h-5 w-5 text-orange-500" />
                  <h3 className="text-lg font-bold text-white uppercase tracking-wider">Jam Operasional Toko</h3>
                </div>
                <p className="text-sm text-slate-400 leading-relaxed mb-6">
                  Toko fisik kami buka setiap hari untuk melayani konsultasi rakit PC, upgrade komponen, maupun klaim garansi secara langsung di tempat.
                </p>

                <div className="space-y-3.5 text-sm">
                  <div className="flex justify-between pb-2 border-b border-white/5">
                    <span className="font-semibold text-slate-400">Senin - Jumat</span>
                    <span className="text-white font-bold font-mono">09:00 - 21:00 WIB</span>
                  </div>
                  <div className="flex justify-between pb-2 border-b border-white/5">
                    <span className="font-semibold text-slate-400">Sabtu - Minggu</span>
                    <span className="text-white font-bold font-mono">10:00 - 19:00 WIB</span>
                  </div>
                  <div className="flex justify-between text-orange-500">
                    <span className="font-bold">Hari Libur Nasional</span>
                    <span className="font-bold">Tetap Buka</span>
                  </div>
                </div>
              </div>

              <div className="mt-8 pt-6 border-t border-white/5">
                <a
                  href="https://t.me/techverse_komputer"
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-center gap-2 w-full rounded-xl bg-sky-600 hover:bg-sky-500 py-3 text-xs font-bold uppercase text-white transition-all shadow-lg"
                >
                  <MessageSquare className="h-4 w-4" />
                  Hubungi Layanan CS Telegram
                </a>
              </div>
            </div>

            {/* Address Info Card */}
            <div className="rounded-2xl border border-white/5 bg-[#161618] p-6 sm:p-8 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2 mb-4">
                  <MapPin className="h-5 w-5 text-orange-500" />
                  <h3 className="text-lg font-bold text-white uppercase tracking-wider">Lokasi Toko Fisik</h3>
                </div>
                <p className="text-sm text-slate-400 leading-relaxed mb-4">
                  Kunjungi toko kami secara langsung untuk melihat unit demo, merakit PC di tempat, dan berkonsultasi langsung dengan teknisi berpengalaman.
                </p>

                <div className="rounded-xl bg-black/40 p-4 border border-white/5 font-sans">
                  <p className="text-xs font-black uppercase text-orange-500 tracking-wider mb-1">Alamat Utama</p>
                  <p className="text-sm font-bold text-white mb-2">TechVerse Komputer</p>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    Ruko TechVerse, Blok C No. 12, Jl. Komputer Raya, Daerah Khusus Ibukota Jakarta Barat, Indonesia.
                  </p>
                </div>
              </div>

              <div className="mt-8 pt-6 border-t border-white/5">
                <a
                  href="https://wa.me/6287882896515"
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-center gap-2 w-full rounded-xl bg-emerald-600 hover:bg-emerald-500 py-3 text-xs font-bold uppercase text-white transition-all shadow-lg"
                >
                  <Smartphone className="h-4 w-4" />
                  Chat Admin via WhatsApp
                </a>
              </div>
            </div>

          </div>
        </div>
      </section>

    </div>
  );
}
