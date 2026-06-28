import { useState, useEffect, FormEvent } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { apiService } from '../services/api';
import { useAuthStore } from '../store/useAuthStore';
import { useCartStore } from '../store/useCartStore';
import { Product, Review } from '../types';
import { formatCurrency } from '../utils/formatCurrency';
import { 
  ArrowLeft, 
  ShoppingCart, 
  Plus, 
  Minus, 
  CheckCircle, 
  AlertCircle, 
  Loader2, 
  ShieldCheck, 
  Truck, 
  RotateCcw,
  Star,
  MessageSquare,
  Calendar,
  User
} from 'lucide-react';

export default function ProductDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { currentUser, gasUrl } = useAuthStore();
  const { addItem, setCartOpen } = useCartStore();

  const [product, setProduct] = useState<Product | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [quantity, setQuantity] = useState(1);

  // Reviews & ratings state
  const [reviews, setReviews] = useState<Review[]>([]);
  const [isReviewsLoading, setIsReviewsLoading] = useState(true);
  const [isVerifiedBuyer, setIsVerifiedBuyer] = useState(false);
  const [submittingReview, setSubmittingReview] = useState(false);
  const [newRating, setNewRating] = useState(5);
  const [hoverRating, setHoverRating] = useState<number | null>(null);
  const [newComment, setNewComment] = useState('');
  const [reviewError, setReviewError] = useState('');

  const fetchReviewsAndVerification = async () => {
    if (!id) return;
    setIsReviewsLoading(true);
    try {
      const data = await apiService.getReviews(gasUrl, id);
      setReviews(data);

      // Check verification if logged in
      if (currentUser) {
        const userOrders = await apiService.getOrders(gasUrl, currentUser.User_ID);
        const completedOrders = userOrders.filter(o => o.Status === 'Completed');
        
        let foundPurchase = false;
        for (const order of completedOrders) {
          try {
            const items = JSON.parse(order.Items_JSON);
            if (Array.isArray(items) && items.some((item: any) => item.Product_ID === id)) {
              foundPurchase = true;
              break;
            }
          } catch (e) {
            console.error(e);
          }
        }
        setIsVerifiedBuyer(foundPurchase);
      } else {
        setIsVerifiedBuyer(false);
      }
    } catch (err) {
      console.error("Error fetching reviews & verification:", err);
    } finally {
      setIsReviewsLoading(false);
    }
  };

  useEffect(() => {
    async function fetchProduct() {
      setIsLoading(true);
      setErrorMsg('');
      try {
        const allProducts = await apiService.getProducts(gasUrl);
        const found = allProducts.find(p => p.Product_ID === id);
        if (found) {
          setProduct(found);
        } else {
          setErrorMsg('Produk tidak ditemukan atau ID tidak valid.');
        }
      } catch (err: any) {
        console.error(err);
        setErrorMsg(err.message || 'Gagal menyinkronkan data katalog produk.');
      } finally {
        setIsLoading(false);
      }
    }

    if (id) {
      fetchProduct();
      fetchReviewsAndVerification();
    }
  }, [id, gasUrl, currentUser]);

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] py-20">
        <Loader2 className="h-12 w-12 text-orange-500 animate-spin mb-4" />
        <p className="text-sm text-slate-400 font-semibold uppercase tracking-wider">Memuat detail spesifikasi gear...</p>
      </div>
    );
  }

  if (errorMsg || !product) {
    return (
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-20 text-center">
        <div className="rounded-2xl border border-rose-950 bg-rose-950/20 p-8 max-w-xl mx-auto">
          <AlertCircle className="h-12 w-12 text-rose-500 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-white uppercase font-sans">Kesalahan Memuat Produk</h3>
          <p className="mt-3 text-sm text-slate-400 leading-relaxed">
            {errorMsg || 'Produk yang Anda cari tidak dapat kami temukan.'}
          </p>
          <Link
            to="/catalog"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-orange-500 px-6 py-3 text-xs font-black uppercase text-black hover:bg-orange-400 transition-all"
          >
            <ArrowLeft className="h-4 w-4" />
            Kembali ke Katalog
          </Link>
        </div>
      </div>
    );
  }

  const price = typeof product.Price === 'string' ? parseFloat(product.Price) : product.Price;
  const stock = typeof product.Stock === 'string' ? parseInt(product.Stock) : product.Stock;
  const discountPrice = product.Discount_Price !== undefined && product.Discount_Price !== null && product.Discount_Price !== ""
    ? (typeof product.Discount_Price === 'string' ? parseFloat(product.Discount_Price) : product.Discount_Price)
    : undefined;
  const hasDiscount = discountPrice !== undefined && discountPrice < price;

  const isOutOfStock = stock <= 0;

  const totalReviewsCount = reviews.length;
  const avgRating = totalReviewsCount > 0 
    ? (reviews.reduce((sum, r) => sum + r.Rating, 0) / totalReviewsCount).toFixed(1)
    : '0.0';

  const handleIncrement = () => {
    if (quantity < stock) {
      setQuantity(prev => prev + 1);
    }
  };

  const handleDecrement = () => {
    if (quantity > 1) {
      setQuantity(prev => prev - 1);
    }
  };

  const handleAddToCart = () => {
    if (product && !isOutOfStock) {
      addItem(product, quantity);
      setCartOpen(true);
    }
  };

  const handleSubmitReview = async (e: FormEvent) => {
    e.preventDefault();
    if (!id || !currentUser) return;
    if (!newComment.trim()) {
      setReviewError('Komentar ulasan tidak boleh kosong.');
      return;
    }
    setSubmittingReview(true);
    setReviewError('');
    try {
      await apiService.addReview(gasUrl, {
        productId: id,
        userId: currentUser.User_ID,
        userName: currentUser.Name,
        rating: newRating,
        comment: newComment.trim()
      });
      setNewComment('');
      setNewRating(5);
      // Re-fetch reviews
      const updatedReviews = await apiService.getReviews(gasUrl, id);
      setReviews(updatedReviews);
    } catch (err: any) {
      setReviewError(err.message || 'Gagal mengirimkan ulasan.');
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 font-sans">
      {/* Breadcrumbs / Back button */}
      <div className="mb-8 flex items-center justify-between">
        <Link
          to="/catalog"
          className="flex items-center gap-2 text-xs font-bold text-slate-400 hover:text-orange-500 transition-colors uppercase tracking-wider"
        >
          <ArrowLeft className="h-4 w-4" />
          Kembali ke Katalog
        </Link>
        <span className="text-[10px] text-slate-500 font-bold uppercase tracking-widest bg-white/5 px-2.5 py-1 rounded-md border border-white/5">
          ID: {product.Product_ID}
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        {/* Left: Product Image Showcase */}
        <div className="lg:col-span-7 flex flex-col gap-4">
          <div className="relative aspect-video sm:aspect-square overflow-hidden rounded-2xl border border-white/10 bg-[#161618] shadow-2xl">
            <img
              src={product.Image_URL || 'https://images.unsplash.com/photo-1531403009284-440f080d1e12?q=80&w=600&auto=format&fit=crop'}
              alt={product.Name}
              className="h-full w-full object-cover transition-all duration-300"
              referrerPolicy="no-referrer"
            />
            <span className="absolute top-4 left-4 rounded-full bg-orange-500 px-3.5 py-1 text-xs font-bold tracking-wider text-black shadow-lg shadow-orange-500/20">
              {product.Category}
            </span>
          </div>
        </div>

        {/* Right: Product Detail Info */}
        <div className="lg:col-span-5 flex flex-col justify-between">
          <div className="space-y-6">
            <div>
              <span className="text-xs font-black uppercase tracking-widest text-orange-500 block mb-1">
                PREMIUM GAMING GEAR
              </span>
              <h1 className="text-3xl sm:text-4xl font-black text-white tracking-tighter leading-tight uppercase font-sans">
                {product.Name}
              </h1>
              <div className="flex items-center gap-2 mt-2.5">
                <div className="flex items-center gap-0.5 text-orange-500">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star 
                      key={i} 
                      className={`h-4 w-4 ${i < Math.round(parseFloat(avgRating)) ? 'fill-orange-500 text-orange-500' : 'text-slate-600'}`} 
                    />
                  ))}
                </div>
                <span className="text-xs font-bold text-slate-300">
                  {avgRating} <span className="text-slate-500 font-semibold">({totalReviewsCount} Ulasan Pelanggan)</span>
                </span>
              </div>
            </div>

            {/* Price & Stock info */}
            <div className="rounded-2xl border border-white/5 bg-[#161618]/50 p-6 backdrop-blur-md">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[10px] uppercase text-slate-500 font-bold tracking-wider">Harga Penawaran</p>
                  {hasDiscount ? (
                    <div className="space-y-1 mt-0.5">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-sm text-slate-500 line-through">
                          {formatCurrency(price)}
                        </span>
                        <span className="rounded bg-red-500/10 text-[9px] px-1.5 py-0.5 font-bold uppercase tracking-wider text-red-500 border border-red-500/15">
                          Diskon Spesial
                        </span>
                      </div>
                      <span className="font-mono text-2xl sm:text-3xl font-black text-red-500 block">
                        {formatCurrency(discountPrice!)}
                      </span>
                    </div>
                  ) : (
                    <span className="font-mono text-2xl sm:text-3xl font-black text-white block mt-0.5">
                      {formatCurrency(price)}
                    </span>
                  )}
                </div>

                <div>
                  {isOutOfStock ? (
                    <span className="flex items-center gap-1.5 rounded-full bg-rose-950/40 px-3.5 py-1.5 text-xs font-bold text-rose-400 border border-rose-500/10">
                      <AlertCircle className="h-4 w-4" />
                      Stok Habis
                    </span>
                  ) : stock <= 5 ? (
                    <span className="flex items-center gap-1.5 rounded-full bg-amber-950/40 px-3.5 py-1.5 text-xs font-bold text-amber-400 border border-amber-500/10 animate-pulse">
                      <AlertCircle className="h-4 w-4" />
                      Sisa {stock} Unit!
                    </span>
                  ) : (
                    <span className="flex items-center gap-1.5 rounded-full bg-emerald-950/40 px-3.5 py-1.5 text-xs font-bold text-emerald-400 border border-emerald-500/10">
                      <CheckCircle className="h-4 w-4" />
                      Tersedia {stock} Unit
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Descriptions & Specs */}
            <div className="space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-white">Spesifikasi & Deskripsi</h3>
              <p className="text-sm text-slate-400 leading-relaxed">
                {product.Description}
              </p>
            </div>

            {/* Performance Guarantees */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
              <div className="flex items-center gap-2 rounded-xl bg-white/5 p-3 border border-white/5">
                <ShieldCheck className="h-5 w-5 text-orange-500 shrink-0" />
                <span className="text-[10px] font-bold text-slate-300 uppercase leading-snug">Original Resmi</span>
              </div>
              <div className="flex items-center gap-2 rounded-xl bg-white/5 p-3 border border-white/5">
                <Truck className="h-5 w-5 text-orange-500 shrink-0" />
                <span className="text-[10px] font-bold text-slate-300 uppercase leading-snug">Gratis Ongkir</span>
              </div>
              <div className="flex items-center gap-2 rounded-xl bg-white/5 p-3 border border-white/5">
                <RotateCcw className="h-5 w-5 text-orange-500 shrink-0" />
                <span className="text-[10px] font-bold text-slate-300 uppercase leading-snug">Garansi 7 Hari</span>
              </div>
            </div>
          </div>

          {/* Quantity Selector and Action Button */}
          <div className="mt-8 pt-8 border-t border-white/5 space-y-4">
            {!isOutOfStock && (
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase text-slate-400">Atur Jumlah Pesanan</span>
                <div className="flex items-center gap-1.5 bg-[#161618] border border-white/10 rounded-xl p-1">
                  <button
                    onClick={handleDecrement}
                    disabled={quantity <= 1}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/5 transition-all disabled:opacity-30 cursor-pointer"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="w-10 text-center font-mono text-sm font-bold text-white">
                    {quantity}
                  </span>
                  <button
                    onClick={handleIncrement}
                    disabled={quantity >= stock}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/5 transition-all disabled:opacity-30 cursor-pointer"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )}

            <button
              id="add-to-cart-detail-btn"
              onClick={handleAddToCart}
              disabled={isOutOfStock}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-orange-500 py-4 text-xs font-black uppercase tracking-wider text-black hover:bg-orange-400 transition-all disabled:opacity-50 cursor-pointer shadow-lg shadow-orange-500/10 active:scale-[0.99]"
            >
              <ShoppingCart className="h-4 w-4" />
              {isOutOfStock ? 'Stok Produk Habis' : `Tambah ${quantity} Item Ke Keranjang`}
            </button>
          </div>
        </div>
      </div>

      {/* Reviews & Ratings Section */}
      <div className="mt-16 pt-16 border-t border-white/5 space-y-12">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h2 className="text-2xl font-black text-white uppercase tracking-tight font-sans flex items-center gap-2">
              <MessageSquare className="h-6 w-6 text-orange-500" />
              Ulasan Pelanggan
            </h2>
            <p className="text-xs text-slate-400 mt-1">Ulasan nyata dan penilaian dari pembeli terverifikasi TechVerse.</p>
          </div>

          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest bg-[#161618] px-4 py-2 rounded-xl border border-white/5 self-start md:self-auto">
            <span className="text-slate-500">Nilai Rata-rata:</span>
            <span className="text-orange-500 font-black font-mono text-sm">{avgRating} / 5.0</span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          
          {/* Left: Summary Stats & Form */}
          <div className="lg:col-span-4 space-y-6">
            <div className="rounded-2xl border border-white/5 bg-[#161618]/30 p-6 space-y-6">
              <div className="text-center pb-6 border-b border-white/5">
                <span className="text-5xl font-black font-mono text-white block">{avgRating}</span>
                <div className="flex items-center justify-center gap-1 text-orange-500 mt-2">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star 
                      key={i} 
                      className={`h-5 w-5 ${i < Math.round(parseFloat(avgRating)) ? 'fill-orange-500 text-orange-500' : 'text-slate-600'}`} 
                    />
                  ))}
                </div>
                <span className="text-xs text-slate-500 font-semibold mt-2 block">Berdasarkan {totalReviewsCount} ulasan</span>
              </div>

              {/* Star breakdown bars */}
              <div className="space-y-2 text-xs">
                {[5, 4, 3, 2, 1].map((ratingVal) => {
                  const count = reviews.filter(r => r.Rating === ratingVal).length;
                  const pct = totalReviewsCount > 0 ? (count / totalReviewsCount) * 100 : 0;
                  return (
                    <div key={ratingVal} className="flex items-center gap-2">
                      <span className="w-3 text-slate-400 font-bold">{ratingVal}</span>
                      <Star className="h-3 w-3 text-orange-500 fill-orange-500 shrink-0" />
                      <div className="h-2 flex-1 rounded-full bg-white/5 overflow-hidden">
                        <div 
                          className="h-full bg-orange-500 rounded-full transition-all duration-500" 
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <span className="w-6 text-right font-mono font-bold text-slate-500">{count}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Write Review Form */}
            <div className="rounded-2xl border border-white/5 bg-[#161618]/50 p-6 space-y-4">
              <h3 className="text-sm font-black text-white uppercase tracking-wider">Tulis Ulasan</h3>
              
              {!currentUser ? (
                <div className="text-center p-4 bg-white/[0.02] rounded-xl border border-white/5 space-y-3">
                  <p className="text-xs text-slate-400">Anda harus masuk ke akun Anda terlebih dahulu untuk memberikan ulasan.</p>
                  <Link 
                    to="/dashboard" 
                    className="inline-block w-full py-2 bg-orange-500 hover:bg-orange-400 text-black font-black text-xs uppercase tracking-wider rounded-lg transition-colors text-center"
                  >
                    Masuk Sekarang
                  </Link>
                </div>
              ) : !isVerifiedBuyer ? (
                <div className="p-4 bg-orange-950/10 border border-orange-500/15 rounded-xl text-left space-y-2">
                  <span className="inline-flex items-center gap-1.5 rounded bg-orange-950/25 px-2 py-0.5 text-[9px] font-bold text-orange-500 border border-orange-500/20 uppercase tracking-widest">
                    Pembeli Terverifikasi Saja
                  </span>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    Hanya pelanggan yang telah membeli produk ini dengan status pesanan <strong>'Completed'</strong> yang dapat menulis ulasan.
                  </p>
                  <p className="text-[10px] text-slate-500">
                    Beli item ini sekarang dan selesaikan pesanan Anda di dasbor admin untuk membuka kunci fitur ulasan!
                  </p>
                </div>
              ) : (
                <form onSubmit={handleSubmitReview} className="space-y-4 text-xs">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Rating Anda</label>
                    <div className="flex items-center gap-1">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setNewRating(star)}
                          onMouseEnter={() => setHoverRating(star)}
                          onMouseLeave={() => setHoverRating(null)}
                          className="p-1 text-orange-500 hover:scale-110 transition-transform cursor-pointer"
                        >
                          <Star 
                            className={`h-6 w-6 transition-all ${
                              star <= (hoverRating ?? newRating) 
                                ? 'fill-orange-500 text-orange-500' 
                                : 'text-slate-600'
                            }`} 
                          />
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Komentar Ulasan</label>
                    <textarea
                      rows={4}
                      value={newComment}
                      onChange={(e) => setNewComment(e.target.value)}
                      placeholder="Bagikan pengalaman Anda menggunakan perangkat gaming premium ini..."
                      className="w-full rounded-xl border border-white/10 bg-[#0a0a0b] p-3 text-white placeholder-slate-600 focus:border-orange-500 focus:ring-1 focus:ring-orange-500 focus:outline-none"
                    />
                  </div>

                  {reviewError && (
                    <p className="text-xs text-rose-500 font-semibold">{reviewError}</p>
                  )}

                  <button
                    type="submit"
                    disabled={submittingReview}
                    className="w-full py-3 bg-orange-500 hover:bg-orange-400 text-black font-black uppercase tracking-wider rounded-xl transition-all disabled:opacity-50 cursor-pointer shadow-lg shadow-orange-500/10 active:scale-[0.98]"
                  >
                    {submittingReview ? 'Mengirim...' : 'Kirim Ulasan Terverifikasi'}
                  </button>
                </form>
              )}
            </div>
          </div>

          {/* Right: Reviews List */}
          <div className="lg:col-span-8 space-y-4">
            {isReviewsLoading ? (
              <div className="flex flex-col items-center justify-center py-12 bg-[#161618]/20 rounded-2xl border border-white/5">
                <Loader2 className="h-8 w-8 text-orange-500 animate-spin mb-2" />
                <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">Memuat ulasan pelanggan...</p>
              </div>
            ) : reviews.length === 0 ? (
              <div className="text-center py-16 px-6 bg-[#161618]/20 rounded-2xl border border-white/5 space-y-3">
                <MessageSquare className="h-10 w-10 text-slate-600 mx-auto" />
                <h4 className="text-sm font-bold text-slate-300 uppercase">Belum Ada Ulasan</h4>
                <p className="text-xs text-slate-500 max-w-sm mx-auto leading-relaxed">
                  Jadilah orang pertama yang memberikan ulasan terverifikasi untuk model perangkat gaming ini!
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {reviews.map((review) => (
                  <div key={review.Review_ID} className="rounded-2xl border border-white/5 bg-[#161618]/25 p-6 space-y-3 hover:bg-[#161618]/40 transition-all duration-300">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/5 text-slate-400">
                          <User className="h-4 w-4" />
                        </div>
                        <div>
                          <span className="text-xs font-black text-white">{review.User_Name}</span>
                          <span className="block text-[10px] text-slate-500 font-mono">ID: {review.User_ID}</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <span className="inline-flex items-center gap-1 rounded bg-orange-950/20 px-2 py-0.5 text-[9px] font-bold text-orange-500 border border-orange-500/15 uppercase tracking-wider">
                          <ShieldCheck className="h-3 w-3 text-orange-500" />
                          Verified Buyer
                        </span>
                        
                        <div className="flex items-center gap-0.5 text-orange-500">
                          {Array.from({ length: 5 }).map((_, i) => (
                            <Star 
                              key={i} 
                              className={`h-3.5 w-3.5 ${i < review.Rating ? 'fill-orange-500 text-orange-500' : 'text-slate-700'}`} 
                            />
                          ))}
                        </div>
                      </div>
                    </div>

                    <p className="text-xs text-slate-300 leading-relaxed font-semibold">
                      "{review.Comment}"
                    </p>

                    <div className="flex items-center gap-1 text-[10px] text-slate-500 font-bold">
                      <Calendar className="h-3.5 w-3.5 text-slate-600" />
                      <span>{new Date(review.Date).toLocaleDateString('id-ID', { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>
      </div>
    </div>
  );
}
