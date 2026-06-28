import { create } from 'zustand';
import { CartItem, Product } from '../types';

interface CartState {
  items: CartItem[];
  isCartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  addItem: (product: Product, quantity?: number) => void;
  removeItem: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
}

export const useCartStore = create<CartState>((set, get) => {
  // Load initial cart from localStorage
  const savedCart = localStorage.getItem('techverse_cart');
  let initialItems: CartItem[] = [];
  
  if (savedCart) {
    try {
      initialItems = JSON.parse(savedCart);
    } catch (e) {
      console.error('Error parsing cart data', e);
    }
  }

  const saveToStorage = (items: CartItem[]) => {
    localStorage.setItem('techverse_cart', JSON.stringify(items));
  };

  return {
    items: initialItems,
    isCartOpen: false,
    setCartOpen: (open) => set({ isCartOpen: open }),
    
    addItem: (product, quantity = 1) => {
      const currentItems = get().items;
      const existingIndex = currentItems.findIndex(
        (item) => item.Product_ID === product.Product_ID
      );

      let updatedItems: CartItem[];

      const originalPrice = typeof product.Price === 'string' ? parseFloat(product.Price) : product.Price;
      const discountPrice = product.Discount_Price !== undefined && product.Discount_Price !== null && product.Discount_Price !== ""
        ? (typeof product.Discount_Price === 'string' ? parseFloat(product.Discount_Price) : product.Discount_Price)
        : undefined;

      const finalPrice = discountPrice !== undefined && discountPrice < originalPrice ? discountPrice : originalPrice;
      const stock = typeof product.Stock === 'string' ? parseInt(product.Stock) : product.Stock;

      if (existingIndex > -1) {
        // Item already in cart, increment quantity
        updatedItems = currentItems.map((item, idx) => {
          if (idx === existingIndex) {
            const newQty = item.quantity + quantity;
            return {
              ...item,
              Price: finalPrice, // Ensure any updated pricing matches the current discount price
              quantity: newQty > stock ? stock : newQty
            };
          }
          return item;
        });
      } else {
        // Add as new item
        updatedItems = [
          ...currentItems,
          {
            Product_ID: product.Product_ID,
            Name: product.Name,
            Category: product.Category,
            Price: finalPrice,
            Stock: stock,
            Image_URL: product.Image_URL,
            quantity: Math.min(quantity, stock)
          }
        ];
      }

      set({ items: updatedItems });
      saveToStorage(updatedItems);
    },

    removeItem: (productId) => {
      const updatedItems = get().items.filter((item) => item.Product_ID !== productId);
      set({ items: updatedItems });
      saveToStorage(updatedItems);
    },

    updateQuantity: (productId, quantity) => {
      if (quantity <= 0) {
        get().removeItem(productId);
        return;
      }

      const updatedItems = get().items.map((item) => {
        if (item.Product_ID === productId) {
          return {
            ...item,
            quantity: quantity > item.Stock ? item.Stock : quantity
          };
        }
        return item;
      });

      set({ items: updatedItems });
      saveToStorage(updatedItems);
    },

    clearCart: () => {
      set({ items: [] });
      localStorage.removeItem('techverse_cart');
    }
  };
});
