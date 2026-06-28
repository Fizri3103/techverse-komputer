import { useState, useEffect, FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/useAuthStore';
import { apiService } from '../services/api';
import { Product, Order, ActivityLog } from '../types';
import { formatCurrency } from '../utils/formatCurrency';
import { 
  ShieldAlert, 
  Package, 
  Plus, 
  Edit3, 
  CheckCircle, 
  RefreshCw, 
  Database, 
  FileText, 
  Tag, 
  Loader2, 
  Trash2, 
  X,
  Lock,
  ArrowLeft,
  TrendingUp,
  Activity,
  Download,
  Search,
  Calendar,
  ShieldCheck,
  ShoppingBag,
  Users
} from 'lucide-react';

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  AreaChart,
  Area
} from 'recharts';

export default function AdminDashboard() {
  const { currentUser, gasUrl } = useAuthStore();
  const navigate = useNavigate();

  // Guard: Protect route
  const isAdmin = currentUser && currentUser.Role === 'Admin';

  // Tabs
  const [activeTab, setActiveTab] = useState<'analytics' | 'products' | 'orders' | 'logs'>('analytics');

  // Products state
  const [products, setProducts] = useState<Product[]>([]);
  const [isProductsLoading, setIsProductsLoading] = useState(true);
  const [productError, setProductError] = useState('');

  // Orders state
  const [orders, setOrders] = useState<Order[]>([]);
  const [isOrdersLoading, setIsOrdersLoading] = useState(true);
  const [orderError, setOrderError] = useState('');

  // Activity Logs state
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const [isLogsLoading, setIsLogsLoading] = useState(true);
  const [logsError, setLogsError] = useState('');
  const [searchLogsQuery, setSearchLogsQuery] = useState('');

  // Modal State (Add / Edit Product)
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  
  // Product Form State
  const [formName, setFormName] = useState('');
  const [formCategory, setFormCategory] = useState('Keyboard');
  const [formPrice, setFormPrice] = useState('');
  const [formDiscountPrice, setFormDiscountPrice] = useState('');
  const [formStock, setFormStock] = useState('');
  const [formImage, setFormImage] = useState('');
  const [formDescription, setFormDescription] = useState('');
  
  // Form submission and action states
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [actionError, setActionError] = useState('');
  const [updatingOrderId, setUpdatingOrderId] = useState<string | null>(null);

  // Load Data
  const loadProducts = async () => {
    setIsProductsLoading(true);
    setProductError('');
    try {
      const data = await apiService.getProducts(gasUrl);
      setProducts(data);
    } catch (err: any) {
      setProductError(err.message || 'Gagal memuat katalog produk.');
    } finally {
      setIsProductsLoading(false);
    }
  };

  const loadOrders = async () => {
    setIsOrdersLoading(true);
    setOrderError('');
    try {
      const data = await apiService.getAllOrders(gasUrl);
      // Sort orders by Date descending
      const sorted = [...data].sort((a, b) => new Date(b.Order_Date).getTime() - new Date(a.Order_Date).getTime());
      setOrders(sorted);
    } catch (err: any) {
      setOrderError(err.message || 'Gagal memuat data seluruh pesanan.');
    } finally {
      setIsOrdersLoading(false);
    }
  };

  const loadLogs = async () => {
    setIsLogsLoading(true);
    setLogsError('');
    try {
      const data = await apiService.getActivityLogs(gasUrl);
      // Sort newest first
      const sorted = [...data].sort((a, b) => new Date(b.Timestamp).getTime() - new Date(a.Timestamp).getTime());
      setLogs(sorted);
    } catch (err: any) {
      setLogsError(err.message || 'Gagal memuat log aktivitas keamanan.');
    } finally {
      setIsLogsLoading(false);
    }
  };

  const getMonthlyData = () => {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
    const monthlyMap: { [key: string]: number } = {};
    
    // Initialize last 6 months
    const now = new Date();
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const monthName = months[d.getMonth()] + ' ' + String(d.getFullYear()).slice(-2);
      monthlyMap[monthName] = 0;
    }

    orders.forEach(order => {
      if (order.Status !== 'Completed') return;
      const d = new Date(order.Order_Date);
      const monthName = months[d.getMonth()] + ' ' + String(d.getFullYear()).slice(-2);
      const amt = typeof order.Total_Amount === 'string' ? parseFloat(order.Total_Amount) : order.Total_Amount;
      if (monthlyMap[monthName] !== undefined) {
        monthlyMap[monthName] += amt;
      } else {
        monthlyMap[monthName] = amt;
      }
    });

    return Object.keys(monthlyMap).map(key => ({
      Bulan: key,
      Pendapatan: monthlyMap[key]
    }));
  };

  const getCategoryData = () => {
    const categorySales: { [key: string]: number } = {};
    
    orders.forEach(order => {
      if (order.Status !== 'Completed') return;
      try {
        const items = JSON.parse(order.Items_JSON);
        items.forEach((item: any) => {
          const prod = products.find(p => p.Product_ID === item.Product_ID);
          const category = prod?.Category || 'Lainnya';
          const qty = item.quantity || 1;
          const price = typeof item.Price === 'string' ? parseFloat(item.Price) : (item.Price || 0);
          const total = price * qty;
          
          categorySales[category] = (categorySales[category] || 0) + total;
        });
      } catch (e) {
        console.error(e);
      }
    });

    const colors = ['#f97316', '#3b82f6', '#10b981', '#a855f7', '#ec4899', '#eab308'];
    return Object.keys(categorySales).map((cat, index) => ({
      name: cat,
      value: categorySales[cat],
      color: colors[index % colors.length]
    }));
  };

  const getProductSalesData = () => {
    const productQty: { [key: string]: number } = {};
    
    orders.forEach(order => {
      if (order.Status !== 'Completed') return;
      try {
        const items = JSON.parse(order.Items_JSON);
        items.forEach((item: any) => {
          productQty[item.Name] = (productQty[item.Name] || 0) + (item.quantity || 1);
        });
      } catch (e) {
        console.error(e);
      }
    });

    return Object.keys(productQty).map(name => ({
      Produk: name.length > 15 ? name.substring(0, 12) + '...' : name,
      Kuantitas: productQty[name]
    })).sort((a, b) => b.Kuantitas - a.Kuantitas).slice(0, 5);
  };

  const handleExportCSV = () => {
    if (orders.length === 0) {
      alert('Tidak ada data pesanan untuk diekspor.');
      return;
    }

    let csvContent = "data:text/csv;charset=utf-8,";
    csvContent += "Order ID,User ID,Order Date,Total Amount,Status,Items\n";

    orders.forEach(o => {
      let itemsStr = "";
      try {
        const items = JSON.parse(o.Items_JSON);
        itemsStr = items.map((i: any) => `${i.Name} (x${i.quantity})`).join(' | ');
      } catch (e) {
        itemsStr = "Unknown Items";
      }
      
      const row = [
        o.Order_ID,
        o.User_ID,
        `"${o.Order_Date}"`,
        o.Total_Amount,
        o.Status,
        `"${itemsStr}"`
      ].join(',');
      
      csvContent += row + "\n";
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `Laporan_Pesanan_TechVerse_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleExportSummaryCSV = () => {
    let csvContent = "data:text/csv;charset=utf-8,";
    csvContent += "Parameter,Nilai\n";
    
    const completedOrders = orders.filter(o => o.Status === 'Completed');
    const totalRev = completedOrders.reduce((sum, o) => sum + (typeof o.Total_Amount === 'string' ? parseFloat(o.Total_Amount) : o.Total_Amount), 0);
    const pendingRev = orders.filter(o => o.Status === 'Pending').reduce((sum, o) => sum + (typeof o.Total_Amount === 'string' ? parseFloat(o.Total_Amount) : o.Total_Amount), 0);
    const aov = completedOrders.length > 0 ? totalRev / completedOrders.length : 0;

    csvContent += `Total Pendapatan Terverifikasi,${totalRev}\n`;
    csvContent += `Pendapatan Menunggu Konfirmasi,${pendingRev}\n`;
    csvContent += `Pesanan Selesai Diproses,${completedOrders.length}\n`;
    csvContent += `Pesanan Menunggu Verifikasi,${orders.length - completedOrders.length}\n`;
    csvContent += `Rata-rata Nilai Pesanan (AOV),${aov.toFixed(2)}\n`;
    csvContent += `Tanggal Cetak,${new Date().toLocaleString('id-ID')}\n`;

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `Ringkasan_Keuangan_TechVerse_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  useEffect(() => {
    if (isAdmin) {
      loadProducts();
      loadOrders();
      loadLogs();
    }
  }, [isAdmin, gasUrl]);

  // Open Modal for Create
  const handleOpenCreate = () => {
    setEditingProduct(null);
    setFormName('');
    setFormCategory('Keyboard');
    setFormPrice('');
    setFormDiscountPrice('');
    setFormStock('');
    setFormImage('');
    setFormDescription('');
    setActionError('');
    setIsProductModalOpen(true);
  };

  // Open Modal for Edit
  const handleOpenEdit = (product: Product) => {
    setEditingProduct(product);
    setFormName(product.Name);
    setFormCategory(product.Category);
    setFormPrice(String(product.Price));
    setFormDiscountPrice(product.Discount_Price !== undefined && product.Discount_Price !== null ? String(product.Discount_Price) : '');
    setFormStock(String(product.Stock));
    setFormImage(product.Image_URL);
    setFormDescription(product.Description);
    setActionError('');
    setIsProductModalOpen(true);
  };

  // Strict Form Validation & Saving
  const handleSaveProduct = async (e: FormEvent) => {
    e.preventDefault();
    setActionError('');
    
    // Client-side validations
    if (!formName.trim()) {
      setActionError('Nama produk wajib diisi.');
      return;
    }
    if (!formCategory.trim()) {
      setActionError('Kategori produk wajib diisi.');
      return;
    }
    
    const parsedPrice = parseFloat(formPrice);
    if (isNaN(parsedPrice) || parsedPrice <= 0) {
      setActionError('Harga produk harus berupa angka positif yang valid.');
      return;
    }

    let parsedDiscountPrice: number | undefined = undefined;
    if (formDiscountPrice.trim()) {
      const parsedDP = parseFloat(formDiscountPrice);
      if (isNaN(parsedDP) || parsedDP < 0) {
        setActionError('Harga diskon harus berupa angka non-negatif yang valid.');
        return;
      }
      if (parsedDP >= parsedPrice) {
        setActionError('Harga diskon harus lebih kecil dari harga asli produk.');
        return;
      }
      parsedDiscountPrice = parsedDP;
    }

    const parsedStock = parseInt(formStock);
    if (isNaN(parsedStock) || parsedStock < 0) {
      setActionError('Stok produk harus berupa bilangan bulat non-negatif.');
      return;
    }

    if (!formDescription.trim()) {
      setActionError('Deskripsi spesifikasi produk wajib diisi.');
      return;
    }

    setIsSubmitting(true);
    try {
      const defaultImg = 'https://images.unsplash.com/photo-1527689368864-3a821dbccc34?q=80&w=600&auto=format&fit=crop';
      const payload = {
        Product_ID: editingProduct ? editingProduct.Product_ID : '',
        Name: formName.trim(),
        Category: formCategory,
        Price: parsedPrice,
        Stock: parsedStock,
        Image_URL: formImage.trim() || defaultImg,
        Description: formDescription.trim(),
        Discount_Price: parsedDiscountPrice !== undefined ? parsedDiscountPrice : ''
      };

      if (editingProduct) {
        // Edit existing
        await apiService.updateProduct(gasUrl, payload);
        try {
          await apiService.addActivityLog(gasUrl, {
            action: 'Product Modified',
            performedBy: currentUser?.Email || 'admin@techverse.com',
            details: `Mengubah spesifikasi produk "${payload.Name}" (ID: ${payload.Product_ID}).`
          });
          loadLogs();
        } catch (logErr) {
          console.error('Failed to log product edit:', logErr);
        }
      } else {
        // Create new
        await apiService.addProduct(gasUrl, payload);
        try {
          await apiService.addActivityLog(gasUrl, {
            action: 'Product Created',
            performedBy: currentUser?.Email || 'admin@techverse.com',
            details: `Menambahkan produk baru "${payload.Name}" ke katalog (Kategori: ${payload.Category}).`
          });
          loadLogs();
        } catch (logErr) {
          console.error('Failed to log product creation:', logErr);
        }
      }

      setIsProductModalOpen(false);
      loadProducts(); // Refresh
    } catch (err: any) {
      setActionError(err.message || 'Gagal menyimpan perubahan ke database Sheets.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Complete Order status
  const handleCompleteOrder = async (orderId: string) => {
    setUpdatingOrderId(orderId);
    try {
      await apiService.updateOrderStatus(gasUrl, orderId, 'Completed');
      // Update local state instantly
      setOrders(prev => prev.map(o => o.Order_ID === orderId ? { ...o, Status: 'Completed' } : o));
      try {
        await apiService.addActivityLog(gasUrl, {
          action: 'Order Status Updated',
          performedBy: currentUser?.Email || 'admin@techverse.com',
          details: `Mengubah status pesanan #${orderId} menjadi 'Completed'.`
        });
        loadLogs();
      } catch (logErr) {
        console.error('Failed to log order update:', logErr);
      }
    } catch (err: any) {
      alert(err.message || 'Gagal mengubah status pesanan.');
    } finally {
      setUpdatingOrderId(null);
    }
  };

  // Render Access Denied Guard Page
  if (!isAdmin) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8 text-center">
        <div className="rounded-3xl border border-rose-950 bg-rose-950/20 p-10 max-w-lg mx-auto shadow-2xl backdrop-blur-md">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-rose-500/10 border border-rose-500/20 mb-6">
            <Lock className="h-7 w-7 text-rose-500" />
          </div>
          <h2 className="text-2xl font-black text-white font-sans uppercase tracking-tight">
            Akses Terproteksi Ditolak
          </h2>
          <p className="mt-3 text-sm text-slate-400 leading-relaxed">
            Anda tidak memiliki izin administrator untuk mengakses panel kendali database Sheets TechVerse Komputer. Silakan login menggunakan akun administrator.
          </p>
          
          <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
            <button
              onClick={() => navigate('/')}
              className="px-5 py-3 rounded-xl text-xs font-bold text-slate-300 bg-white/5 border border-white/5 hover:bg-white/10 transition-all cursor-pointer flex items-center justify-center gap-1"
            >
              <ArrowLeft className="h-4 w-4" />
              Kembali ke Beranda
            </button>
            <a
              href="#/catalog"
              className="px-5 py-3 rounded-xl text-xs font-black text-black bg-orange-500 hover:bg-orange-400 transition-all cursor-pointer inline-flex items-center justify-center"
            >
              Uji Coba Demo Akun Admin
            </a>
          </div>

          <div className="mt-6 p-4 rounded-xl bg-black/40 border border-white/5 text-[11px] text-slate-500 leading-relaxed text-left">
            💡 <strong>Saran Pengujian:</strong> Anda dapat keluar (logout) terlebih dahulu lalu masuk kembali menggunakan akun administrator demo bawaan berikut untuk menguji fitur RBAC ini:
            <div className="mt-2 font-mono text-[10px] bg-slate-900/50 p-2 rounded border border-white/5 space-y-0.5">
              <div>Email: <span className="text-orange-400">admin@techverse.com</span></div>
              <div>Password: <span className="text-orange-400">admin</span></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Analytics calculations
  const completedOrders = orders.filter(o => o.Status === 'Completed');
  const totalRevenue = completedOrders.reduce((sum, o) => sum + (typeof o.Total_Amount === 'string' ? parseFloat(o.Total_Amount) : o.Total_Amount), 0);
  const pendingRevenue = orders.filter(o => o.Status === 'Pending').reduce((sum, o) => sum + (typeof o.Total_Amount === 'string' ? parseFloat(o.Total_Amount) : o.Total_Amount), 0);
  const averageOrderValue = completedOrders.length > 0 ? totalRevenue / completedOrders.length : 0;
  
  // Prepare chart data
  const monthlyRevenueData = getMonthlyData();
  const categorySalesData = getCategoryData();
  const topProductsData = getProductSalesData();

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 font-sans">
      
      {/* Header and Title */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-8">
        <div>
          <div className="flex items-center gap-2">
            <span className="rounded bg-amber-950/30 px-2.5 py-0.5 text-[10px] font-bold text-amber-500 border border-amber-500/15">
              Role: System Administrator
            </span>
            {gasUrl ? (
              <span className="rounded bg-emerald-950/30 px-2.5 py-0.5 text-[10px] font-bold text-emerald-400 border border-emerald-500/15">
                Sheets Live Terkoneksi
              </span>
            ) : (
              <span className="rounded bg-orange-950/30 px-2.5 py-0.5 text-[10px] font-bold text-orange-400 border border-orange-500/15">
                Mode Offline Demo
              </span>
            )}
          </div>
          <h1 className="text-3xl font-black text-white tracking-tighter uppercase font-sans mt-2">
            Panel Administrator
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Kelola katalog produk perangkat keras dan selesaikan manifest pesanan pelanggan secara real-time.
          </p>
        </div>

        {/* Sync trigger button */}
        <button
          onClick={() => {
            loadProducts();
            loadOrders();
            loadLogs();
          }}
          className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold text-slate-300 bg-white/5 hover:bg-white/10 border border-white/5 transition-all cursor-pointer"
        >
          <RefreshCw className="h-3.5 w-3.5 text-orange-500" />
          Sinkronkan Ulang Sheets
        </button>
      </div>

      {/* Tabs Selector */}
      <div className="flex flex-wrap items-center gap-3 border-b border-white/5 pb-5 mb-8">
        <button
          onClick={() => setActiveTab('analytics')}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${
            activeTab === 'analytics'
              ? 'bg-orange-500 text-black shadow-lg shadow-orange-500/10 font-black'
              : 'text-slate-400 hover:text-white hover:bg-white/5'
          }`}
        >
          <TrendingUp className="h-4 w-4" />
          Grafik & Analitik
        </button>

        <button
          onClick={() => setActiveTab('products')}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${
            activeTab === 'products'
              ? 'bg-orange-500 text-black shadow-lg shadow-orange-500/10 font-black'
              : 'text-slate-400 hover:text-white hover:bg-white/5'
          }`}
        >
          <Package className="h-4 w-4" />
          Kelola Produk ({products.length})
        </button>

        <button
          onClick={() => setActiveTab('orders')}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${
            activeTab === 'orders'
              ? 'bg-orange-500 text-black shadow-lg shadow-orange-500/10 font-black'
              : 'text-slate-400 hover:text-white hover:bg-white/5'
          }`}
        >
          <FileText className="h-4 w-4" />
          Kelola Pesanan ({orders.length})
        </button>

        <button
          onClick={() => setActiveTab('logs')}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 ${
            activeTab === 'logs'
              ? 'bg-orange-500 text-black shadow-lg shadow-orange-500/10 font-black'
              : 'text-slate-400 hover:text-white hover:bg-white/5'
          }`}
        >
          <Activity className="h-4 w-4" />
          Log Audit Keamanan ({logs.length})
        </button>
      </div>

      {/* Tab Content: ANALYTICS */}
      {activeTab === 'analytics' && (
        <div className="space-y-8 animate-fade-in">
          {/* Section Header */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <h2 className="text-base font-black text-white uppercase tracking-tight flex items-center gap-1.5">
                <TrendingUp className="h-5 w-5 text-orange-500" />
                Dashboard Analitik & Kinerja Finansial
              </h2>
              <p className="text-xs text-slate-400 mt-1">
                Visualisasi real-time tren pendapatan bulanan dan performa kategori produk terlaris dari Google Sheets.
              </p>
            </div>

            {/* Export Buttons */}
            <div className="flex items-center gap-2 self-stretch sm:self-auto">
              <button
                onClick={handleExportSummaryCSV}
                className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold text-slate-300 bg-white/5 hover:bg-white/10 border border-white/5 transition-all cursor-pointer"
                title="Ekspor Ringkasan Parameter Finansial"
              >
                <Download className="h-3.5 w-3.5" />
                Ekspor Ringkasan
              </button>
              <button
                onClick={handleExportCSV}
                className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-black text-black bg-orange-500 hover:bg-orange-400 transition-all cursor-pointer shadow-lg shadow-orange-500/10"
                title="Ekspor Seluruh Pesanan"
              >
                <Download className="h-3.5 w-3.5" />
                Ekspor Data Pesanan
              </button>
            </div>
          </div>

          {/* Quick Metrics Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Metric 1 */}
            <div className="rounded-2xl border border-white/5 bg-[#161618]/40 p-5 backdrop-blur-md">
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-500 font-bold uppercase tracking-wider">Total Pendapatan</span>
                <div className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-400">
                  <TrendingUp className="h-4 w-4" />
                </div>
              </div>
              <span className="block mt-3 font-mono text-2xl font-black text-white tracking-tight">
                {formatCurrency(totalRevenue)}
              </span>
              <p className="text-[10px] text-emerald-400 font-semibold mt-1">✓ Terverifikasi Lunas</p>
            </div>

            {/* Metric 2 */}
            <div className="rounded-2xl border border-white/5 bg-[#161618]/40 p-5 backdrop-blur-md">
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-500 font-bold uppercase tracking-wider">Menunggu Pembayaran</span>
                <div className="p-1.5 rounded-lg bg-orange-500/10 text-orange-400">
                  <Loader2 className="h-4 w-4 animate-spin" />
                </div>
              </div>
              <span className="block mt-3 font-mono text-2xl font-black text-white tracking-tight text-orange-400">
                {formatCurrency(pendingRevenue)}
              </span>
              <p className="text-[10px] text-orange-400/70 font-semibold mt-1">⏱ Sedang Diproses Admin</p>
            </div>

            {/* Metric 3 */}
            <div className="rounded-2xl border border-white/5 bg-[#161618]/40 p-5 backdrop-blur-md">
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-500 font-bold uppercase tracking-wider">Rata-rata Pesanan (AOV)</span>
                <div className="p-1.5 rounded-lg bg-blue-500/10 text-blue-400">
                  <ShoppingBag className="h-4 w-4" />
                </div>
              </div>
              <span className="block mt-3 font-mono text-2xl font-black text-white tracking-tight">
                {formatCurrency(averageOrderValue)}
              </span>
              <p className="text-[10px] text-slate-500 font-semibold mt-1">Per transaksi lunas</p>
            </div>

            {/* Metric 4 */}
            <div className="rounded-2xl border border-white/5 bg-[#161618]/40 p-5 backdrop-blur-md">
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-500 font-bold uppercase tracking-wider">Rasio Penyelesaian</span>
                <div className="p-1.5 rounded-lg bg-purple-500/10 text-purple-400">
                  <CheckCircle className="h-4 w-4" />
                </div>
              </div>
              <span className="block mt-3 text-2xl font-black text-white tracking-tight">
                {completedOrders.length} / {orders.length}
              </span>
              <p className="text-[10px] text-slate-500 font-semibold mt-1">
                {orders.length > 0 ? ((completedOrders.length / orders.length) * 100).toFixed(1) : 0}% Pesanan Selesai
              </p>
            </div>
          </div>

          {/* Charts Row */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            
            {/* Monthly revenue trends - Bar Chart */}
            <div className="lg:col-span-7 rounded-2xl border border-white/5 bg-[#161618]/25 p-6 space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="text-xs font-black text-white uppercase tracking-wider">Tren Pendapatan Bulanan (6 Bulan Terakhir)</h3>
                <span className="text-[10px] text-slate-500 font-mono uppercase font-bold">Lunas</span>
              </div>
              <div className="h-80 w-full text-xs font-mono">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={monthlyRevenueData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" />
                    <XAxis dataKey="Bulan" stroke="#64748b" fontSize={10} />
                    <YAxis stroke="#64748b" fontSize={10} tickFormatter={(v) => `Rp ${(v/1e6).toFixed(0)}M`} />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#0a0a0b', borderColor: 'rgba(255,255,255,0.1)', borderRadius: '12px' }}
                      labelClassName="text-white font-bold text-xs uppercase"
                      formatter={(v: any) => [formatCurrency(v), "Pendapatan"]}
                    />
                    <Bar dataKey="Pendapatan" fill="#f97316" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Category Pie chart */}
            <div className="lg:col-span-5 rounded-2xl border border-white/5 bg-[#161618]/25 p-6 space-y-4 flex flex-col justify-between">
              <h3 className="text-xs font-black text-white uppercase tracking-wider">Proporsi Pendapatan per Kategori</h3>
              
              {categorySalesData.length === 0 ? (
                <div className="flex-1 flex flex-col items-center justify-center py-12 text-slate-500 text-xs text-center">
                  <PieChart className="h-8 w-8 mb-2 stroke-1 text-slate-600 mx-auto" />
                  Belum ada transaksi tuntas untuk dikelompokkan.
                </div>
              ) : (
                <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 items-center gap-4">
                  <div className="h-56 w-full text-xs font-mono relative">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={categorySalesData}
                          cx="50%"
                          cy="50%"
                          innerRadius={60}
                          outerRadius={80}
                          paddingAngle={4}
                          dataKey="value"
                        >
                          {categorySalesData.map((entry: any, index: number) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip
                          contentStyle={{ backgroundColor: '#0a0a0b', borderColor: 'rgba(255,255,255,0.1)', borderRadius: '12px' }}
                          formatter={(v: any) => [formatCurrency(v), "Penjualan"]}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                    <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                      <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Total Sales</span>
                      <span className="font-mono text-sm font-bold text-white">{(totalRevenue/1e6).toFixed(1)} JT</span>
                    </div>
                  </div>

                  <div className="space-y-1.5 justify-center flex flex-col">
                    {categorySalesData.map((item: any, idx: number) => (
                      <div key={idx} className="flex items-center justify-between text-xs">
                        <div className="flex items-center gap-2">
                          <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                          <span className="text-slate-300 font-semibold">{item.name}</span>
                        </div>
                        <span className="font-mono text-slate-400 font-bold">{formatCurrency(item.value)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Top Products Bar Chart */}
          <div className="rounded-2xl border border-white/5 bg-[#161618]/25 p-6 space-y-4">
            <h3 className="text-xs font-black text-white uppercase tracking-wider">Top 5 Perangkat Gaming Terlaris (Kuantitas Terjual)</h3>
            
            {topProductsData.length === 0 ? (
              <div className="text-center py-12 text-slate-500 text-xs font-semibold">
                Belum ada data kuantitas barang terjual.
              </div>
            ) : (
              <div className="h-64 w-full text-xs font-mono">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={topProductsData} layout="vertical" margin={{ top: 10, right: 10, left: 20, bottom: 10 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.02)" horizontal={false} />
                    <XAxis type="number" stroke="#64748b" fontSize={10} />
                    <YAxis type="category" dataKey="Produk" stroke="#64748b" fontSize={10} width={100} />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#0a0a0b', borderColor: 'rgba(255,255,255,0.1)', borderRadius: '12px' }}
                      formatter={(v: any) => [`${v} Unit`, "Terjual"]}
                    />
                    <Bar dataKey="Kuantitas" fill="#3b82f6" radius={[0, 4, 4, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tab Content: SECURITY AUDIT LOGS */}
      {activeTab === 'logs' && (
        <div className="space-y-6 animate-fade-in">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <h2 className="text-base font-black text-white uppercase tracking-tight flex items-center gap-1.5">
                <Activity className="h-5 w-5 text-orange-500 animate-pulse" />
                Audit Trail Aktivitas Keamanan
              </h2>
              <p className="text-xs text-slate-400 mt-1">
                Log histori terekam secara real-time pada database Sheets "Activity_Logs" untuk mematuhi prinsip compliance & audit keamanan.
              </p>
            </div>

            {/* Logs Search Input */}
            <div className="relative w-full sm:w-64">
              <span className="absolute left-3 top-2.5 text-slate-500">
                <Search className="h-4 w-4" />
              </span>
              <input
                type="text"
                value={searchLogsQuery}
                onChange={(e) => setSearchLogsQuery(e.target.value)}
                placeholder="Cari log atau pelaku..."
                className="w-full rounded-xl border border-white/10 bg-[#161618] py-2 pl-9 pr-4 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500"
              />
            </div>
          </div>

          {isLogsLoading ? (
            <div className="flex flex-col items-center justify-center py-20 bg-[#161618]/20 rounded-2xl border border-white/5">
              <Loader2 className="h-8 w-8 text-orange-500 animate-spin mb-3" />
              <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">Menyelaraskan audit trail keamanan...</p>
            </div>
          ) : logsError ? (
            <div className="rounded-2xl border border-rose-950 bg-rose-950/10 p-6 text-center text-rose-400 text-sm">
              {logsError}
            </div>
          ) : logs.length === 0 ? (
            <div className="text-center py-16 bg-[#161618]/20 rounded-2xl border border-white/5 text-slate-500 text-xs font-semibold space-y-2">
              <Search className="h-8 w-8 mx-auto text-slate-700" />
              <p>Belum ada entri log yang tercatat di database.</p>
            </div>
          ) : (
            <div className="overflow-hidden rounded-2xl border border-white/5 bg-[#161618]/30">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-white/5 text-[10px] text-slate-500 font-bold uppercase tracking-wider bg-black/25">
                      <th className="p-4">Tanggal / Waktu</th>
                      <th className="p-4">Jenis Aksi</th>
                      <th className="p-4">Pelaku</th>
                      <th className="p-4">Detail Aktivitas</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5 text-[11px] text-slate-300 font-medium">
                    {logs
                      .filter(log => 
                        log.Action.toLowerCase().includes(searchLogsQuery.toLowerCase()) ||
                        log.Performed_By.toLowerCase().includes(searchLogsQuery.toLowerCase()) ||
                        log.Details.toLowerCase().includes(searchLogsQuery.toLowerCase())
                      )
                      .map((log) => {
                        // Style action labels beautifully
                        let actionColor = 'bg-white/5 text-slate-400 border-white/5';
                        if (log.Action === 'Admin Login') {
                          actionColor = 'bg-blue-950/40 text-blue-400 border-blue-500/10';
                        } else if (log.Action === 'Product Created') {
                          actionColor = 'bg-emerald-950/40 text-emerald-400 border-emerald-500/10';
                        } else if (log.Action === 'Product Modified') {
                          actionColor = 'bg-amber-950/40 text-amber-400 border-amber-500/10';
                        } else if (log.Action === 'Order Status Updated') {
                          actionColor = 'bg-purple-950/40 text-purple-400 border-purple-500/10';
                        }

                        return (
                          <tr key={log.Log_ID} className="hover:bg-white/[0.01] transition-colors">
                            <td className="p-4 whitespace-nowrap text-slate-500 font-bold font-mono">
                              {new Date(log.Timestamp).toLocaleString('id-ID')}
                            </td>
                            <td className="p-4 whitespace-nowrap">
                              <span className={`px-2.5 py-1 rounded border text-[9px] font-black uppercase tracking-wider ${actionColor}`}>
                                {log.Action}
                              </span>
                            </td>
                            <td className="p-4 whitespace-nowrap font-semibold text-slate-400 font-mono">
                              {log.Performed_By}
                            </td>
                            <td className="p-4 text-slate-200 leading-normal max-w-sm sm:max-w-md md:max-w-lg">
                              {log.Details}
                            </td>
                          </tr>
                        );
                      })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Tab Content: PRODUCTS */}
      {activeTab === 'products' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-base font-black text-white uppercase tracking-tight flex items-center gap-1.5">
              <Tag className="h-4 w-4 text-orange-500" />
              Manifest Katalog Produk
            </h2>
            <button
              onClick={handleOpenCreate}
              className="flex items-center gap-1.5 bg-orange-500 hover:bg-orange-400 text-black px-4 py-2.5 rounded-xl text-xs font-bold cursor-pointer transition-all shadow-lg shadow-orange-500/5 active:scale-95"
            >
              <Plus className="h-4 w-4" />
              Tambah Gear Baru
            </button>
          </div>

          {isProductsLoading ? (
            <div className="flex flex-col items-center justify-center py-16">
              <Loader2 className="h-8 w-8 text-orange-500 animate-spin mb-3" />
              <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">Mencari manifest katalog...</p>
            </div>
          ) : productError ? (
            <div className="rounded-2xl border border-rose-950 bg-rose-950/10 p-6 text-center text-rose-400 text-sm">
              {productError}
            </div>
          ) : products.length === 0 ? (
            <div className="text-center py-12 text-slate-500 text-sm font-semibold">
              Tidak ada produk dalam katalog. Silakan buat yang baru.
            </div>
          ) : (
            <div className="overflow-x-auto rounded-2xl border border-white/5 bg-[#161618]/30">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-white/5 text-[10px] text-slate-500 font-bold uppercase tracking-wider bg-black/25">
                    <th className="p-4">Foto / ID</th>
                    <th className="p-4">Nama Perangkat</th>
                    <th className="p-4">Kategori</th>
                    <th className="p-4 text-right">Harga Satuan</th>
                    <th className="p-4 text-center">Stok</th>
                    <th className="p-4 text-center">Tindakan</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5 text-xs text-slate-300">
                  {products.map((p) => (
                    <tr key={p.Product_ID} className="hover:bg-white/[0.01] transition-colors">
                      <td className="p-4 flex items-center gap-3">
                        <img 
                          src={p.Image_URL} 
                          alt={p.Name} 
                          className="w-10 h-10 rounded-lg object-cover bg-slate-800"
                          referrerPolicy="no-referrer"
                        />
                        <span className="font-mono text-[10px] text-slate-500 font-bold">{p.Product_ID}</span>
                      </td>
                      <td className="p-4 font-bold text-white max-w-[200px] truncate">{p.Name}</td>
                      <td className="p-4">
                        <span className="px-2 py-0.5 rounded bg-white/5 border border-white/5 text-[10px] font-bold uppercase text-slate-400">
                          {p.Category}
                        </span>
                      </td>
                      <td className="p-4 text-right font-mono font-bold">
                        {p.Discount_Price !== undefined && p.Discount_Price !== null && p.Discount_Price !== "" && Number(p.Discount_Price) < Number(p.Price) ? (
                          <div className="flex flex-col items-end">
                            <span className="text-[10px] text-slate-500 line-through">
                              {formatCurrency(p.Price)}
                            </span>
                            <span className="text-red-400 font-bold">
                              {formatCurrency(Number(p.Discount_Price))}
                            </span>
                          </div>
                        ) : (
                          <span className="text-white">
                            {formatCurrency(p.Price)}
                          </span>
                        )}
                      </td>
                      <td className="p-4 text-center">
                        <span className={`font-mono font-bold ${Number(p.Stock) === 0 ? 'text-rose-500' : 'text-emerald-400'}`}>
                          {p.Stock} unit
                        </span>
                      </td>
                      <td className="p-4">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            onClick={() => handleOpenEdit(p)}
                            className="p-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/5 text-slate-300 hover:text-white transition-all cursor-pointer flex items-center gap-1"
                            title="Edit Produk"
                          >
                            <Edit3 className="h-3.5 w-3.5" />
                            <span>Edit</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Tab Content: ORDERS */}
      {activeTab === 'orders' && (
        <div className="space-y-6">
          <h2 className="text-base font-black text-white uppercase tracking-tight flex items-center gap-1.5">
            <FileText className="h-4 w-4 text-orange-500" />
            Manifest Pesanan Seluruh Pelanggan
          </h2>

          {isOrdersLoading ? (
            <div className="flex flex-col items-center justify-center py-16">
              <Loader2 className="h-8 w-8 text-orange-500 animate-spin mb-3" />
              <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">Mengambil manifest pesanan...</p>
            </div>
          ) : orderError ? (
            <div className="rounded-2xl border border-rose-950 bg-rose-950/10 p-6 text-center text-rose-400 text-sm">
              {orderError}
            </div>
          ) : orders.length === 0 ? (
            <div className="text-center py-12 text-slate-500 text-sm font-semibold">
              Belum ada riwayat pesanan tercatat di dalam sistem database.
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map((order) => {
                let orderedItems: any[] = [];
                try {
                  orderedItems = JSON.parse(order.Items_JSON);
                } catch (e) {
                  console.error('Error parsing order items', e);
                }

                return (
                  <div key={order.Order_ID} className="rounded-2xl border border-white/5 bg-[#161618]/30 p-6 flex flex-col md:flex-row justify-between gap-6 hover:border-white/10 transition-all">
                    <div className="space-y-4 flex-1">
                      {/* Header */}
                      <div className="flex flex-wrap items-center gap-3">
                        <span className="font-mono text-xs font-bold text-white bg-black/40 px-3 py-1 rounded-md border border-white/5">
                          ID: {order.Order_ID}
                        </span>
                        <span className="text-[11px] text-slate-500 font-bold">
                          {new Date(order.Order_Date).toLocaleString('id-ID')}
                        </span>
                        <span className="text-[11px] text-slate-500 font-bold font-mono">
                          User ID: {order.User_ID}
                        </span>
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${
                          order.Status === 'Completed'
                            ? 'bg-emerald-950/20 text-emerald-400 border-emerald-500/10'
                            : 'bg-amber-950/20 text-amber-400 border-amber-500/10 animate-pulse'
                        }`}>
                          {order.Status === 'Completed' ? 'Selesai' : 'Sedang Diproses'}
                        </span>
                      </div>

                      {/* Items */}
                      <div className="space-y-2 pl-1 border-l border-white/5">
                        {orderedItems.map((item: any, idx: number) => (
                          <div key={idx} className="flex items-center gap-2 text-xs">
                            <span className="text-slate-400 font-medium">{item.Name}</span>
                            <span className="text-slate-600 font-bold font-mono">x{item.quantity}</span>
                            <span className="text-slate-500 font-mono text-[10px]">({formatCurrency(item.Price)})</span>
                          </div>
                        ))}
                      </div>

                      {/* Total paid */}
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Total Pembayaran:</span>
                        <span className="font-mono text-sm font-bold text-white">
                          {formatCurrency(order.Total_Amount)}
                        </span>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center justify-end">
                      {order.Status === 'Pending' ? (
                        <button
                          onClick={() => handleCompleteOrder(order.Order_ID)}
                          disabled={updatingOrderId === order.Order_ID}
                          className="flex items-center gap-1.5 rounded-xl bg-orange-500 hover:bg-orange-400 disabled:bg-[#1f1f22] disabled:text-slate-600 text-black px-4 py-2.5 text-xs font-black uppercase tracking-wider transition-all cursor-pointer shadow-lg shadow-orange-500/5 active:scale-95"
                        >
                          {updatingOrderId === order.Order_ID ? (
                            <>
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                              Memproses...
                            </>
                          ) : (
                            <>
                              <CheckCircle className="h-3.5 w-3.5" />
                              Selesaikan Pesanan
                            </>
                          )}
                        </button>
                      ) : (
                        <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-400 bg-emerald-950/10 border border-emerald-500/5 px-4 py-2.5 rounded-xl select-none">
                          <CheckCircle className="h-4 w-4" />
                          SELESAI DIPROSES
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* PRODUCT FORM MODAL (ADD & EDIT) */}
      {isProductModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm animate-fade-in">
          <div className="w-full max-w-xl rounded-2xl border border-white/10 bg-[#0a0a0b] p-6 shadow-2xl relative max-h-[90vh] overflow-y-auto">
            
            {/* Header */}
            <div className="flex items-center justify-between border-b border-white/5 pb-4 mb-5">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <Package className="h-5 w-5 text-orange-500" />
                {editingProduct ? 'Edit Perangkat Gaming' : 'Tambah Perangkat Baru'}
              </h3>
              <button
                onClick={() => setIsProductModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-[#161618] hover:text-white transition-all cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSaveProduct} className="space-y-4">
              
              {/* Product Name */}
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">Nama Perangkat</label>
                <input
                  type="text"
                  required
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  placeholder="Contoh: Asus ROG Gladius III Wireless"
                  className="w-full rounded-xl border border-white/10 bg-[#161618] p-3 text-sm text-white focus:outline-none focus:border-orange-500 transition-all placeholder-slate-600 font-semibold"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Category Selection */}
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">Kategori</label>
                  <select
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-[#161618] p-3 text-sm text-white focus:outline-none focus:border-orange-500 transition-all font-semibold cursor-pointer"
                  >
                    <option value="Keyboard">Keyboard</option>
                    <option value="Mouse">Mouse</option>
                    <option value="Monitor">Monitor</option>
                    <option value="Audio">Audio</option>
                    <option value="Components">Komponen (Components)</option>
                  </select>
                </div>

                {/* Stock Input */}
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">Stok Awal</label>
                  <input
                    type="number"
                    required
                    min={0}
                    value={formStock}
                    onChange={(e) => setFormStock(e.target.value)}
                    placeholder="Contoh: 15"
                    className="w-full rounded-xl border border-white/10 bg-[#161618] p-3 text-sm text-white focus:outline-none focus:border-orange-500 transition-all font-mono"
                  />
                </div>
              </div>

              {/* Price Input */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">Harga Produk (Rupiah)</label>
                  <div className="relative">
                    <span className="absolute left-3.5 top-3 text-xs font-bold text-slate-500">Rp</span>
                    <input
                      type="number"
                      required
                      min={1}
                      value={formPrice}
                      onChange={(e) => setFormPrice(e.target.value)}
                      placeholder="Contoh: 1599000"
                      className="w-full rounded-xl border border-white/10 bg-[#161618] p-3 pl-10 text-sm text-white focus:outline-none focus:border-orange-500 transition-all font-mono"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">Harga Diskon (Opsional)</label>
                  <div className="relative">
                    <span className="absolute left-3.5 top-3 text-xs font-bold text-slate-500">Rp</span>
                    <input
                      type="number"
                      min={0}
                      value={formDiscountPrice}
                      onChange={(e) => setFormDiscountPrice(e.target.value)}
                      placeholder="Kosongkan jika tidak promo"
                      className="w-full rounded-xl border border-white/10 bg-[#161618] p-3 pl-10 text-sm text-white focus:outline-none focus:border-orange-500 transition-all font-mono"
                    />
                  </div>
                </div>
              </div>

              {/* Image URL Input */}
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">Foto URL Produk (Unsplash / Eksternal)</label>
                <input
                  type="url"
                  value={formImage}
                  onChange={(e) => setFormImage(e.target.value)}
                  placeholder="https://images.unsplash.com/photo-..."
                  className="w-full rounded-xl border border-white/10 bg-[#161618] p-3 text-sm text-white focus:outline-none focus:border-orange-500 transition-all font-mono placeholder-slate-600"
                />
                <p className="mt-1.5 text-[10px] text-slate-500 leading-normal">
                  Masukkan URL gambar JPG/PNG eksternal yang valid. Jika dikosongkan, kami akan menggunakan gambar placeholder premium.
                </p>
              </div>

              {/* Description Input */}
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">Spesifikasi & Deskripsi Produk</label>
                <textarea
                  required
                  rows={3}
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                  placeholder="Tuliskan detail fitur, spesifikasi teknis, garansi produk..."
                  className="w-full rounded-xl border border-white/10 bg-[#161618] p-3 text-sm text-white focus:outline-none focus:border-orange-500 transition-all placeholder-slate-600"
                />
              </div>

              {/* Error logs inside form */}
              {actionError && (
                <div className="rounded-xl border border-rose-950 bg-rose-950/20 p-3 text-xs text-rose-400 text-center font-bold">
                  ⚠️ {actionError}
                </div>
              )}

              {/* Bottom Actions */}
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-white/5 mt-6">
                <button
                  type="button"
                  onClick={() => setIsProductModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl text-xs font-bold text-slate-400 hover:bg-[#161618] transition-all cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex items-center gap-1.5 px-6 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider text-black bg-orange-500 hover:bg-orange-400 transition-all disabled:opacity-50 cursor-pointer shadow-lg shadow-orange-500/10"
                >
                  {isSubmitting ? (
                    <>
                      <RefreshCw className="h-3 w-3 animate-spin" />
                      Menyimpan...
                    </>
                  ) : (
                    'Simpan Gear'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
