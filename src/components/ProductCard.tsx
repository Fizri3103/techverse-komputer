import React from 'react';
import { Product } from '../types';
import { formatCurrency } from '../utils/formatCurrency';
import { AlertCircle, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

interface ProductCardProps {
  key?: any;
  product: Product;
  onViewDetails?: (product: Product) => void; // Made optional
}

export default function ProductCard({ product }: ProductCardProps): React.JSX.Element {
  const price = typeof product.Price === 'string' ? parseFloat(product.Price) : product.Price;
  const stock = typeof product.Stock === 'string' ? parseInt(product.Stock) : product.Stock;
  const discountPrice = product.Discount_Price !== undefined && product.Discount_Price !== null && product.Discount_Price !== ""
    ? (typeof product.Discount_Price === 'string' ? parseFloat(product.Discount_Price) : product.Discount_Price)
    : undefined;

  const hasDiscount = discountPrice !== undefined && discountPrice < price;

  const isOutOfStock = stock <= 0;
  const isFewLeft = stock > 0 && stock <= 5;

  return (
    <Link
      id={`product-card-${product.Product_ID}`}
      to={`/product/${product.Product_ID}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-white/5 bg-[#161618] hover:border-orange-500/50 hover:ring-1 hover:ring-orange-500/20 transition-all hover:-translate-y-1 hover:shadow-xl hover:shadow-orange-500/5 duration-300"
    >
      {/* Product Image Stage */}
      <div className="relative aspect-square overflow-hidden bg-[#1f1f22]">
        <img
          src={product.Image_URL || 'https://images.unsplash.com/photo-1531403009284-440f080d1e12?q=80&w=600&auto=format&fit=crop'}
          alt={product.Name}
          className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
          referrerPolicy="no-referrer"
        />
        
        {/* Category Tag overlay */}
        <span className="absolute top-3 left-3 rounded-md bg-black/70 px-2.5 py-1 text-xs font-semibold tracking-wide text-orange-500 backdrop-blur-sm border border-orange-500/10">
          {product.Category}
        </span>

        {/* Stock Level overlay */}
        <div className="absolute bottom-3 right-3">
          {isOutOfStock ? (
            <span className="flex items-center gap-1 rounded-md bg-rose-950/80 px-2 py-1 text-[10px] font-bold text-rose-400 border border-rose-500/20 backdrop-blur-sm">
              <AlertCircle className="h-3 w-3" />
              Habis
            </span>
          ) : isFewLeft ? (
            <span className="rounded-md bg-amber-950/80 px-2 py-1 text-[10px] font-bold text-amber-400 border border-amber-500/20 backdrop-blur-sm animate-pulse">
              Sisa {stock} Unit
            </span>
          ) : (
            <span className="rounded-md bg-emerald-950/80 px-2 py-1 text-[10px] font-bold text-emerald-400 border border-emerald-500/20 backdrop-blur-sm">
              Tersedia
            </span>
          )}
        </div>
      </div>

      {/* Product Information Body */}
      <div className="flex flex-1 flex-col p-5">
        <h4 className="font-sans font-bold text-base text-white group-hover:text-orange-500 transition-colors line-clamp-1">
          {product.Name}
        </h4>
        
        <p className="mt-1.5 text-xs text-slate-400 line-clamp-2 leading-relaxed flex-1">
          {product.Description}
        </p>

        {/* Pricing and Actions Panel */}
        <div className="mt-5 flex items-center justify-between pt-4 border-t border-white/5">
          <div className="flex flex-col">
            <span className="text-[10px] uppercase tracking-wider text-slate-500">Harga</span>
            {hasDiscount ? (
              <div className="flex flex-col">
                <span className="font-mono text-[10px] text-slate-500 line-through">
                  {formatCurrency(price)}
                </span>
                <span className="font-mono text-sm font-bold text-red-500 tracking-tight">
                  {formatCurrency(discountPrice!)}
                </span>
              </div>
            ) : (
              <span className="font-mono text-sm font-bold text-white tracking-tight">
                {formatCurrency(price)}
              </span>
            )}
          </div>

          <div className="flex items-center gap-1 text-xs font-bold text-orange-500 group-hover:text-orange-400 transition-colors">
            Detail Gear
            <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-1 transition-transform" />
          </div>
        </div>
      </div>
    </Link>
  );
}
