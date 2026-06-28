import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/useAuthStore';
import { apiService } from '../services/api';
import { Product } from '../types';
import { formatCurrency } from '../utils/formatCurrency';
import ProductCard from '../components/ProductCard';
import { Search, SlidersHorizontal, RefreshCcw, AlertCircle, Layers, ArrowUpDown } from 'lucide-react';

export default function Catalog() {
  const { gasUrl } = useAuthStore();
  const navigate = useNavigate();
  
  // State
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [sortBy, setSortBy] = useState('default');

  const handleOrderHero = () => {
    const rtxProduct = products.find((p) => p.Name.toLowerCase().includes('4080') || p.Name.toLowerCase().includes('4090')) || products[0];
    if (rtxProduct) {
      navigate(`/product/${rtxProduct.Product_ID}`);
    } else {
      navigate(`/product/PROD_6`);
    }
  };

  // Load Products
  const loadProducts = async () => {
    setIsLoading(true);
    setErrorMsg('');
    try {
      const data = await apiService.getProducts(gasUrl);
      setProducts(data);
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || 'Gagal menyinkronkan katalog. Periksa koneksi Anda atau coba lagi.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadProducts();
  }, [gasUrl]);

  // Categories
  const categories = ['All', 'Keyboard', 'Mouse', 'Monitor', 'Audio', 'Components'];
  const categoryDisplayNames: Record<string, string> = {
    'All': 'Semua Kategori',
    'Keyboard': 'Keyboard',
    'Mouse': 'Mouse',
    'Monitor': 'Monitor',
    'Audio': 'Audio',
    'Components': 'Komponen'
  };

  // Filter & Sort Logic
  const processedProducts = products
    .filter((product) => {
      const matchesSearch = product.Name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                            product.Category.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory = selectedCategory === 'All' || product.Category === selectedCategory;
      return matchesSearch && matchesCategory;
    })
    .sort((a, b) => {
      const priceA = typeof a.Price === 'string' ? parseFloat(a.Price) : a.Price;
      const priceB = typeof b.Price === 'string' ? parseFloat(b.Price) : b.Price;

      if (sortBy === 'price-asc') {
        return priceA - priceB;
      } else if (sortBy === 'price-desc') {
        return priceB - priceA;
      }
      return 0; // Default sorting (unsorted / Sheets order)
    });

  return (
    <div id="catalog-view" className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 font-sans">
      
      {/* Title & Description */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-black tracking-tighter text-white font-sans uppercase">
            Katalog Perangkat
          </h1>
          <p className="mt-2 text-sm text-slate-400">
            Lengkapi setup Anda dengan periferal gaming premium dan perangkat keras komputer tangguh.
          </p>
        </div>
        
        {/* Connection status indicator */}
        <div className="flex items-center gap-2 text-xs text-slate-500 font-semibold tracking-wide bg-white/5 px-3 py-1.5 rounded-lg border border-white/5">
          <Layers className="h-4 w-4 text-orange-500" />
          <span>MENAMPILKAN {processedProducts.length} PRODUK</span>
        </div>
      </div>

      {/* Featured Hero Banner */}
      <div className="relative rounded-3xl overflow-hidden h-[260px] mb-8 group border border-white/5">
        <div className="absolute inset-0 bg-gradient-to-r from-black via-black/40 to-transparent z-10"></div>
        <div className="absolute inset-0 bg-[#161618]"></div>
        <div className="absolute right-[-10%] top-0 h-full w-2/3 bg-orange-500/10 blur-[100px] rounded-full"></div>
        <div className="relative z-20 h-full flex flex-col justify-center p-6 sm:p-10">
          <span className="text-orange-500 font-bold text-xs tracking-widest uppercase mb-2">Stok Baru Hari Ini</span>
          <h2 className="text-2xl sm:text-4xl font-black text-white leading-tight mb-4 tracking-tighter italic uppercase">NVIDIA GEFORCE<br/>RTX 4080 SUPER</h2>
          <p className="text-slate-400 text-xs sm:text-sm max-w-sm mb-6 line-clamp-2">GPU GeForce terbaik. Menghadirkan lompatan performa, efisiensi, dan grafis bertenaga AI yang luar biasa.</p>
          <button
            onClick={handleOrderHero}
            className="bg-white hover:bg-slate-200 text-black font-bold text-xs py-3 px-8 rounded-full uppercase tracking-widest w-fit active:scale-95 transition-all cursor-pointer shadow-lg shadow-white/5"
          >
            Lihat Spesifikasi & Pesan — Rp 21.499.000
          </button>
        </div>
      </div>

      {/* Filters & Search Control Bar */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        {/* Search Bar */}
        <div className="md:col-span-2 relative">
          <Search className="absolute top-3.5 left-3.5 h-4.5 w-4.5 text-slate-500" />
          <input
            id="product-search-input"
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari produk berdasarkan nama, spesifikasi, atau merk..."
            className="w-full rounded-xl border border-white/10 bg-[#161618] p-3 pl-11 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-orange-500 transition-all"
          />
        </div>

        {/* Categories Selector */}
        <div className="flex items-center gap-2 border border-white/10 rounded-xl p-1 bg-[#161618]">
          <SlidersHorizontal className="h-4 w-4 ml-2.5 text-slate-500 flex-shrink-0" />
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="w-full bg-transparent text-sm text-slate-300 focus:outline-none py-1.5 cursor-pointer pr-4 font-semibold"
          >
            {categories.map((cat) => (
              <option key={cat} value={cat} className="bg-[#0a0a0b] text-slate-300">
                {categoryDisplayNames[cat]}
              </option>
            ))}
          </select>
        </div>

        {/* Sorting Dropdown */}
        <div className="flex items-center gap-2 border border-white/10 rounded-xl p-1 bg-[#161618]">
          <ArrowUpDown className="h-4 w-4 ml-2.5 text-slate-500 flex-shrink-0" />
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="w-full bg-transparent text-sm text-slate-300 focus:outline-none py-1.5 cursor-pointer pr-4 font-semibold"
          >
            <option value="default" className="bg-[#0a0a0b] text-slate-300">Urutkan: Relevansi</option>
            <option value="price-asc" className="bg-[#0a0a0b] text-slate-300">Harga: Terendah ke Tertinggi</option>
            <option value="price-desc" className="bg-[#0a0a0b] text-slate-300">Harga: Tertinggi ke Terendah</option>
          </select>
        </div>
      </div>

      {/* Responsive Category Quick Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-4 scrollbar-none mb-8 border-b border-white/5">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`px-4 py-1.5 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
              selectedCategory === cat
                ? 'bg-orange-500/10 text-orange-500 border-orange-500/40'
                : 'bg-transparent text-slate-500 border-white/5 hover:text-slate-300 hover:border-white/10'
            }`}
          >
            {categoryDisplayNames[cat].replace('Semua Kategori', 'Semua')}
          </button>
        ))}
      </div>

      {/* Error state */}
      {errorMsg && (
        <div className="rounded-2xl border border-rose-950 bg-rose-950/20 p-6 text-center max-w-xl mx-auto my-12">
          <AlertCircle className="h-10 w-10 text-rose-500 mx-auto mb-4" />
          <h3 className="text-lg font-bold text-white">Sinkronisasi Katalog Gagal</h3>
          <p className="mt-2 text-sm text-slate-400 leading-relaxed">
            {errorMsg}
          </p>
          <button
            onClick={loadProducts}
            className="mt-6 flex items-center gap-1.5 mx-auto rounded-xl bg-[#161618] px-4 py-2 text-xs font-bold text-white hover:bg-[#1f1f22] border border-white/10 transition-all cursor-pointer"
          >
            <RefreshCcw className="h-3.5 w-3.5" />
            Coba Sinkronkan Kembali
          </button>
        </div>
      )}

      {/* Loading state: skeleton grid */}
      {isLoading && !errorMsg && (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((idx) => (
            <div
              key={idx}
              className="flex flex-col overflow-hidden rounded-2xl border border-white/5 bg-[#161618]/55 p-4 animate-pulse h-[420px]"
            >
              <div className="aspect-square w-full rounded-xl bg-[#1f1f22] mb-4" />
              <div className="h-4 w-1/3 rounded bg-[#1f1f22] mb-2" />
              <div className="h-6 w-3/4 rounded bg-[#1f1f22] mb-3" />
              <div className="h-12 w-full rounded bg-[#1f1f22] mt-auto" />
            </div>
          ))}
        </div>
      )}

      {/* Empty State */}
      {!isLoading && !errorMsg && processedProducts.length === 0 && (
        <div className="text-center py-20 bg-[#161618]/30 rounded-2xl border border-white/5 max-w-xl mx-auto">
          <AlertCircle className="h-10 w-10 text-slate-500 mx-auto mb-4" />
          <p className="text-base text-slate-400 font-semibold">Tidak ada produk yang cocok dengan pencarian Anda.</p>
          <button
            onClick={() => {
              setSearchQuery('');
              setSelectedCategory('All');
              setSortBy('default');
            }}
            className="mt-4 text-xs font-bold text-orange-500 hover:underline cursor-pointer"
          >
            Reset Filter Pencarian Katalog
          </button>
        </div>
      )}

      {/* Catalog Grid */}
      {!isLoading && !errorMsg && processedProducts.length > 0 && (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {processedProducts.map((product) => (
            <ProductCard
              key={product.Product_ID}
              product={product}
            />
          ))}
        </div>
      )}
    </div>
  );
}
