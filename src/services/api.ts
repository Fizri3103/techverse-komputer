import { User, Product, Order, CartItem, Review, ActivityLog } from '../types';

// Mock DB Initial Data
const MOCK_PRODUCTS: Product[] = [
  {
    Product_ID: "PROD_1",
    Name: "Apex Pro TKL Mechanical Keyboard",
    Category: "Keyboard",
    Price: 3299000,
    Stock: 15,
    Image_URL: "https://images.unsplash.com/photo-1618384887929-16ec33fab9ef?q=80&w=600&auto=format&fit=crop",
    Description: "SteelSeries Apex Pro TKL with OmniPoint adjustable mechanical switches, OLED smart display, and premium magnetic wrist rest.",
    Discount_Price: 2999000
  },
  {
    Product_ID: "PROD_2",
    Name: "Logitech G Pro X Superlight 2",
    Category: "Mouse",
    Price: 2399000,
    Stock: 20,
    Image_URL: "https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7?q=80&w=600&auto=format&fit=crop",
    Description: "The champion of wireless gaming mice. LIGHTSPEED wireless, HERO 2 sensor, and featherweight design under 60 grams.",
    Discount_Price: 2199000
  },
  {
    Product_ID: "PROD_3",
    Name: "ASUS ROG Swift OLED PG27AQDM",
    Category: "Monitor",
    Price: 16499000,
    Stock: 5,
    Image_URL: "https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?q=80&w=600&auto=format&fit=crop",
    Description: "27-inch 1440p OLED gaming monitor featuring a blazingly fast 240Hz refresh rate, 0.03ms response time, and intelligent cooling design."
  },
  {
    Product_ID: "PROD_4",
    Name: "HyperX Cloud III Wireless Headset",
    Category: "Audio",
    Price: 1999000,
    Stock: 12,
    Image_URL: "https://images.unsplash.com/photo-1546435770-a3e426bf472b?q=80&w=600&auto=format&fit=crop",
    Description: "Legendary comfort meets wireless freedom. Signature memory foam, DTS Headphone:X Spatial Audio, and up to 120-hour battery life.",
    Discount_Price: 1799000
  },
  {
    Product_ID: "PROD_5",
    Name: "Intel Core i9-14900K Processor",
    Category: "Components",
    Price: 9899000,
    Stock: 8,
    Image_URL: "https://images.unsplash.com/photo-1591405351990-4726e331f141?q=80&w=600&auto=format&fit=crop",
    Description: "Intel 14th Gen Desktop Processor. 24 Cores (8 P-cores + 16 E-cores), up to 6.0 GHz out of the box, unlocked for enthusiast performance."
  },
  {
    Product_ID: "PROD_6",
    Name: "ROG Strix GeForce RTX 4080 Super",
    Category: "Components",
    Price: 21499000,
    Stock: 4,
    Image_URL: "https://images.unsplash.com/photo-1591488320449-011701bb6704?q=80&w=600&auto=format&fit=crop",
    Description: "ASUS ROG Strix NVIDIA GeForce RTX 4080 Super OC Edition 16GB GDDR6X, engineered with Axial-tech fans, high-rigidity frame, and Aura Sync RGB.",
    Discount_Price: 19999000
  }
];

const MOCK_REVIEWS: Review[] = [
  {
    Review_ID: "REV_1",
    Product_ID: "PROD_1",
    User_ID: "USR_MOCK_1",
    User_Name: "Budi Santoso",
    Rating: 5,
    Comment: "Switch OmniPoint-nya sangat responsif untuk gaming FPS kompetitif! Build quality keyboard ini luar biasa solid.",
    Date: "2026-06-25T14:30:00.000Z"
  },
  {
    Review_ID: "REV_2",
    Product_ID: "PROD_1",
    User_ID: "USR_MOCK_2",
    User_Name: "Clara Wijaya",
    Rating: 4,
    Comment: "Keyboard yang sangat nyaman dipakai mengetik seharian. Sayangnya harganya cukup premium, tapi sangat sebanding.",
    Date: "2026-06-26T09:15:00.000Z"
  },
  {
    Review_ID: "REV_3",
    Product_ID: "PROD_2",
    User_ID: "USR_MOCK_3",
    User_Name: "Rian Hidayat",
    Rating: 5,
    Comment: "Ringan banget! Sensor Hero 2 sangat akurat, baterainya juga super awet.",
    Date: "2026-06-24T18:45:00.000Z"
  }
];

const MOCK_LOGS: ActivityLog[] = [
  {
    Log_ID: "LOG_1",
    Timestamp: "2026-06-25T08:00:00.000Z",
    Action: "Database Initialized",
    Performed_By: "System",
    Details: "Inisialisasi database katalog perangkat keras TechVerse Komputer."
  },
  {
    Log_ID: "LOG_2",
    Timestamp: "2026-06-25T10:15:22.000Z",
    Action: "Admin Login",
    Performed_By: "admin@techverse.com",
    Details: "Sukses masuk ke panel kontrol administrator dari IP internal."
  }
];

// Helper to interact with local storage mock database
function getLocalStorageDB() {
  const users = localStorage.getItem('techverse_mock_users');
  const products = localStorage.getItem('techverse_mock_products');
  const orders = localStorage.getItem('techverse_mock_orders');
  const reviews = localStorage.getItem('techverse_mock_reviews');
  const logs = localStorage.getItem('techverse_mock_activity_logs');

  const defaultUsers = [
    {
      User_ID: "USR_ADMIN",
      Name: "Admin TechVerse",
      Email: "admin@techverse.com",
      Password: "admin",
      Phone: "08123456789",
      Role: "Admin"
    },
    {
      User_ID: "USR_CUSTOMER",
      Name: "Pelanggan TechVerse",
      Email: "user@techverse.com",
      Password: "user",
      Phone: "08129876543",
      Role: "User"
    }
  ];

  if (!users) localStorage.setItem('techverse_mock_users', JSON.stringify(defaultUsers));
  if (!products) localStorage.setItem('techverse_mock_products', JSON.stringify(MOCK_PRODUCTS));
  if (!orders) localStorage.setItem('techverse_mock_orders', JSON.stringify([]));
  if (!reviews) localStorage.setItem('techverse_mock_reviews', JSON.stringify(MOCK_REVIEWS));
  if (!logs) localStorage.setItem('techverse_mock_activity_logs', JSON.stringify(MOCK_LOGS));

  let parsedUsers: any[] = defaultUsers;
  try {
    if (users) {
      const parsed = JSON.parse(users);
      if (Array.isArray(parsed)) {
        parsedUsers = parsed;
      }
    }
  } catch (e) {
    console.error("Error parsing techverse_mock_users, falling back to default users", e);
    parsedUsers = [...defaultUsers];
  }

  let updated = false;
  defaultUsers.forEach(du => {
    const exists = parsedUsers.some((u: any) => (u.Email || u.email || '').toLowerCase().trim() === du.Email.toLowerCase().trim());
    if (!exists) {
      parsedUsers.push(du);
      updated = true;
    }
  });
  if (updated) {
    localStorage.setItem('techverse_mock_users', JSON.stringify(parsedUsers));
  }

  let parsedProducts = MOCK_PRODUCTS;
  try {
    if (products) {
      const parsed = JSON.parse(products);
      if (Array.isArray(parsed)) parsedProducts = parsed;
    }
  } catch (e) {
    parsedProducts = MOCK_PRODUCTS;
  }

  let parsedOrders: any[] = [];
  try {
    if (orders) {
      const parsed = JSON.parse(orders);
      if (Array.isArray(parsed)) parsedOrders = parsed;
    }
  } catch (e) {}

  let parsedReviews = MOCK_REVIEWS;
  try {
    if (reviews) {
      const parsed = JSON.parse(reviews);
      if (Array.isArray(parsed)) parsedReviews = parsed;
    }
  } catch (e) {}

  let parsedLogs = MOCK_LOGS;
  try {
    if (logs) {
      const parsed = JSON.parse(logs);
      if (Array.isArray(parsed)) parsedLogs = parsed;
    }
  } catch (e) {}

  return {
    users: parsedUsers,
    products: parsedProducts,
    orders: parsedOrders,
    reviews: parsedReviews,
    logs: parsedLogs
  };
}

function saveLocalStorageDB(data: { users: any[]; products: any[]; orders: any[]; reviews: any[]; logs: any[] }) {
  localStorage.setItem('techverse_mock_users', JSON.stringify(data.users));
  localStorage.setItem('techverse_mock_products', JSON.stringify(data.products));
  localStorage.setItem('techverse_mock_orders', JSON.stringify(data.orders));
  localStorage.setItem('techverse_mock_reviews', JSON.stringify(data.reviews));
  localStorage.setItem('techverse_mock_activity_logs', JSON.stringify(data.logs));
}

/**
 * Executes a CORS-safe fetch request to Google Apps Script.
 * For POST requests, we omit standard JSON headers to bypass CORS preflight checks.
 * Google Apps Script handles this perfectly since we send a stringified JSON body.
 */
async function apiFetch(url: string, options?: RequestInit) {
  const response = await fetch(url, {
    ...options,
    mode: 'cors',
    // We intentionally omit 'Content-Type: application/json' to prevent CORS preflight OPTIONS blockages
    // Google Apps Script doPost parses the postData.contents directly.
  });
  
  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }
  
  return await response.json();
}

export const apiService = {
  
  // 1. Fetch Products
  getProducts: async (gasUrl: string): Promise<Product[]> => {
    if (!gasUrl) {
      // Simulate API call latency
      await new Promise((resolve) => setTimeout(resolve, 600));
      return getLocalStorageDB().products;
    }

    try {
      const result = await apiFetch(`${gasUrl}?action=getProducts`);
      if (result.success) {
        return result.data.map((p: any) => ({
          ...p,
          Price: typeof p.Price === 'string' ? parseFloat(p.Price) : p.Price,
          Stock: typeof p.Stock === 'string' ? parseInt(p.Stock) : p.Stock,
          Discount_Price: p.Discount_Price !== undefined && p.Discount_Price !== null && p.Discount_Price !== "" 
            ? (typeof p.Discount_Price === 'string' ? parseFloat(p.Discount_Price) : p.Discount_Price) 
            : undefined
        }));
      }
      throw new Error(result.error || "Failed to fetch products");
    } catch (error: any) {
      console.error("GAS Products Fetch Error, falling back to Mock:", error);
      throw new Error(error.message || "Network error fetching products");
    }
  },

  // 2. Fetch User Specific Orders
  getOrders: async (gasUrl: string, userId: string): Promise<Order[]> => {
    if (!gasUrl) {
      await new Promise((resolve) => setTimeout(resolve, 500));
      const db = getLocalStorageDB();
      return db.orders.filter((order: any) => order.User_ID === userId);
    }

    try {
      const result = await apiFetch(`${gasUrl}?action=getOrders&userId=${userId}`);
      if (result.success) {
        return result.data;
      }
      throw new Error(result.error || "Failed to fetch orders");
    } catch (error: any) {
      console.error("GAS Orders Fetch Error:", error);
      throw new Error(error.message || "Network error fetching orders");
    }
  },

  // 3. Register User
  register: async (gasUrl: string, payload: any): Promise<User> => {
    const registerLocal = () => {
      const db = getLocalStorageDB();
      const emailExists = db.users.some(
        (u: any) => (u.Email || u.email || '').toLowerCase() === payload.email.toLowerCase()
      );
      if (emailExists) {
        throw new Error("Email ini sudah terdaftar");
      }

      const newUser = {
        User_ID: "USR_" + Date.now(),
        Name: payload.name,
        Email: payload.email,
        Password: payload.password, // Store as plain/base64
        Phone: payload.phone,
        Role: "User"
      };

      db.users.push(newUser);
      saveLocalStorageDB(db);

      return {
        User_ID: newUser.User_ID,
        Name: newUser.Name,
        Email: newUser.Email,
        Phone: newUser.Phone,
        Role: newUser.Role
      };
    };

    if (!gasUrl) {
      await new Promise((resolve) => setTimeout(resolve, 800));
      return registerLocal();
    }

    try {
      const result = await apiFetch(gasUrl, {
        method: 'POST',
        body: JSON.stringify({
          action: 'register',
          name: payload.name,
          email: payload.email,
          password: payload.password,
          phone: payload.phone
        })
      });

      if (result.success) {
        return result.data;
      }
      throw new Error(result.error || "Pendaftaran di database Spreadsheet gagal.");
    } catch (error: any) {
      console.error("GAS Registration Error:", error);
      throw new Error(error.message || "Pendaftaran gagal karena masalah koneksi database Spreadsheet.");
    }
  },

  // 4. Login User
  login: async (gasUrl: string, payload: any): Promise<User> => {
    const loginLocal = () => {
      const db = getLocalStorageDB();
      let user = db.users.find((u: any) => {
        const uEmail = u.Email || u.email || '';
        const uPassword = u.Password || u.password || '';
        const searchEmail = payload.email || '';
        const searchPassword = payload.password || '';
        return uEmail.toLowerCase().trim() === searchEmail.toLowerCase().trim() && 
               String(uPassword) === String(searchPassword);
      });

      // Foolproof fallback for default admin
      if (!user && payload.email?.toLowerCase().trim() === 'admin@techverse.com' && payload.password === 'admin') {
        const adminUser = {
          User_ID: "USR_ADMIN",
          Name: "Admin TechVerse",
          Email: "admin@techverse.com",
          Password: "admin",
          Phone: "08123456789",
          Role: "Admin"
        };
        db.users.push(adminUser);
        saveLocalStorageDB(db);
        user = adminUser;
      }
      
      // Foolproof fallback for default customer
      if (!user && payload.email?.toLowerCase().trim() === 'user@techverse.com' && payload.password === 'user') {
        const customerUser = {
          User_ID: "USR_CUSTOMER",
          Name: "Pelanggan TechVerse",
          Email: "user@techverse.com",
          Password: "user",
          Phone: "08129876543",
          Role: "User"
        };
        db.users.push(customerUser);
        saveLocalStorageDB(db);
        user = customerUser;
      }

      if (user) {
        return {
          User_ID: user.User_ID || user.userId || user.user_id,
          Name: user.Name || user.name,
          Email: user.Email || user.email,
          Phone: user.Phone || user.phone || '',
          Role: user.Role || user.role || 'User'
        };
      }
      throw new Error("Invalid email or password");
    };

    if (!gasUrl) {
      await new Promise((resolve) => setTimeout(resolve, 700));
      return loginLocal();
    }

    try {
      const result = await apiFetch(gasUrl, {
        method: 'POST',
        body: JSON.stringify({
          action: 'login',
          email: payload.email,
          password: payload.password
        })
      });

      if (result.success) {
        return result.data;
      }
      throw new Error(result.error || "Email atau kata sandi tidak valid di database Spreadsheet.");
    } catch (error: any) {
      console.error("GAS Login Error:", error);
      throw new Error(error.message || "Login gagal karena masalah koneksi database Spreadsheet.");
    }
  },

  // 5. Create Order
  createOrder: async (gasUrl: string, payload: { userId: string; items: CartItem[]; totalAmount: number }): Promise<{ Order_ID: string }> => {
    if (!gasUrl) {
      await new Promise((resolve) => setTimeout(resolve, 900));
      const db = getLocalStorageDB();
      const orderId = "ORD_" + Date.now();
      
      const newOrder: Order = {
        Order_ID: orderId,
        User_ID: payload.userId,
        Order_Date: new Date().toISOString(),
        Items_JSON: JSON.stringify(payload.items),
        Total_Amount: payload.totalAmount,
        Status: 'Pending'
      };

      // Subtract stock
      const lowStockItems: any[] = [];
      db.products = db.products.map((p: any) => {
        const item = payload.items.find((oi) => oi.Product_ID === p.Product_ID);
        if (item) {
          const newStock = Math.max(0, Number(p.Stock) - item.quantity);
          if (newStock <= 5) {
            lowStockItems.push({ name: p.Name, stock: newStock });
          }
          return {
            ...p,
            Stock: newStock
          };
        }
        return p;
      });

      // Simulate sending low stock emails by adding to activity logs
      lowStockItems.forEach((item) => {
        const alertLog: ActivityLog = {
          Log_ID: "LOG_" + Date.now() + "_" + Math.floor(Math.random() * 1000),
          Timestamp: new Date().toISOString(),
          Action: "Low Stock Alert",
          Performed_By: "System",
          Details: `Peringatan: Stok produk "${item.name}" menipis (Sisa stok: ${item.stock}). Email peringatan otomatis dikirim ke admin@techverse.com.`
        };
        db.logs.unshift(alertLog);
      });

      db.orders.push(newOrder);
      saveLocalStorageDB(db);

      return { Order_ID: orderId };
    }

    try {
      const result = await apiFetch(gasUrl, {
        method: 'POST',
        body: JSON.stringify({
          action: 'createOrder',
          userId: payload.userId,
          items: payload.items.map(item => ({
            Product_ID: item.Product_ID,
            Name: item.Name,
            Price: item.Price,
            quantity: item.quantity
          })),
          totalAmount: payload.totalAmount
        })
      });

      if (result.success) {
        return result.data;
      }
      throw new Error(result.error || "Order creation failed");
    } catch (error: any) {
      console.error("GAS Order Creation Error:", error);
      throw new Error(error.message || "Order creation failed due to connection error");
    }
  },

  // 6. Fetch All Orders (Admin)
  getAllOrders: async (gasUrl: string): Promise<Order[]> => {
    if (!gasUrl) {
      await new Promise((resolve) => setTimeout(resolve, 500));
      return getLocalStorageDB().orders;
    }
    try {
      const result = await apiFetch(`${gasUrl}?action=getAllOrders`);
      if (result.success) return result.data;
      throw new Error(result.error || "Gagal mengambil semua pesanan");
    } catch (error: any) {
      console.error("GAS Admin Orders Fetch Error:", error);
      throw new Error(error.message || "Gagal mengambil semua pesanan");
    }
  },

  // 7. Update Order Status (Admin)
  updateOrderStatus: async (gasUrl: string, orderId: string, status: 'Pending' | 'Completed'): Promise<boolean> => {
    if (!gasUrl) {
      await new Promise((resolve) => setTimeout(resolve, 400));
      const db = getLocalStorageDB();
      db.orders = db.orders.map((o: any) => o.Order_ID === orderId ? { ...o, Status: status } : o);
      saveLocalStorageDB(db);
      return true;
    }
    try {
      const result = await apiFetch(gasUrl, {
        method: 'POST',
        body: JSON.stringify({ action: 'updateOrderStatus', orderId, status })
      });
      return !!result.success;
    } catch (error: any) {
      console.error("GAS Update Order Status Error:", error);
      throw new Error(error.message || "Gagal memperbarui status pesanan");
    }
  },

  // 8. Add Product (Admin)
  addProduct: async (gasUrl: string, payload: any): Promise<Product> => {
    if (!gasUrl) {
      await new Promise((resolve) => setTimeout(resolve, 600));
      const db = getLocalStorageDB();
      const newProduct: Product = {
        Product_ID: "PROD_" + Date.now(),
        Name: payload.Name,
        Category: payload.Category,
        Price: parseFloat(payload.Price) || 0,
        Stock: parseInt(payload.Stock) || 0,
        Image_URL: payload.Image_URL || 'https://images.unsplash.com/photo-1527689368864-3a821dbccc34?q=80&w=600&auto=format&fit=crop',
        Description: payload.Description || '',
        Discount_Price: payload.Discount_Price !== undefined && payload.Discount_Price !== "" ? parseFloat(payload.Discount_Price) : undefined
      };
      db.products.push(newProduct);
      saveLocalStorageDB(db);
      return newProduct;
    }
    try {
      const result = await apiFetch(gasUrl, {
        method: 'POST',
        body: JSON.stringify({ action: 'addProduct', ...payload })
      });
      if (result.success) return result.data;
      throw new Error(result.error || "Gagal menambahkan produk");
    } catch (error: any) {
      console.error("GAS Add Product Error:", error);
      throw new Error(error.message || "Gagal menambahkan produk");
    }
  },

  // 9. Update Product (Admin)
  updateProduct: async (gasUrl: string, payload: any): Promise<Product> => {
    if (!gasUrl) {
      await new Promise((resolve) => setTimeout(resolve, 600));
      const db = getLocalStorageDB();
      db.products = db.products.map((p: any) => p.Product_ID === payload.Product_ID ? {
        ...p,
        Name: payload.Name,
        Category: payload.Category,
        Price: parseFloat(payload.Price) || 0,
        Stock: parseInt(payload.Stock) || 0,
        Image_URL: payload.Image_URL,
        Description: payload.Description,
        Discount_Price: payload.Discount_Price !== undefined && payload.Discount_Price !== "" ? parseFloat(payload.Discount_Price) : undefined
      } : p);
      saveLocalStorageDB(db);
      return payload;
    }
    try {
      const result = await apiFetch(gasUrl, {
        method: 'POST',
        body: JSON.stringify({ action: 'updateProduct', ...payload })
      });
      if (result.success) return result.data;
      throw new Error(result.error || "Gagal memperbarui produk");
    } catch (error: any) {
      console.error("GAS Update Product Error:", error);
      throw new Error(error.message || "Gagal memperbarui produk");
    }
  },

  // 10. Fetch Reviews (Public/Product Detail)
  getReviews: async (gasUrl: string, productId: string): Promise<Review[]> => {
    if (!gasUrl) {
      await new Promise((resolve) => setTimeout(resolve, 300));
      const db = getLocalStorageDB();
      return db.reviews.filter((r: any) => r.Product_ID === productId);
    }
    try {
      const result = await apiFetch(`${gasUrl}?action=getReviews&productId=${productId}`);
      if (result.success) return result.data;
      throw new Error(result.error || "Gagal memuat ulasan");
    } catch (error: any) {
      console.error("GAS Get Reviews Error, falling back to Mock:", error);
      const db = getLocalStorageDB();
      return db.reviews.filter((r: any) => r.Product_ID === productId);
    }
  },

  // 11. Add Review (Verified Buyers)
  addReview: async (gasUrl: string, payload: { productId: string; userId: string; userName: string; rating: number; comment: string }): Promise<Review> => {
    if (!gasUrl) {
      await new Promise((resolve) => setTimeout(resolve, 400));
      const db = getLocalStorageDB();
      const newReview: Review = {
        Review_ID: "REV_" + Date.now(),
        Product_ID: payload.productId,
        User_ID: payload.userId,
        User_Name: payload.userName,
        Rating: payload.rating,
        Comment: payload.comment,
        Date: new Date().toISOString()
      };
      db.reviews.push(newReview);
      saveLocalStorageDB(db);
      return newReview;
    }
    try {
      const result = await apiFetch(gasUrl, {
        method: 'POST',
        body: JSON.stringify({ action: 'addReview', ...payload })
      });
      if (result.success) return result.data;
      throw new Error(result.error || "Gagal mengirim ulasan");
    } catch (error: any) {
      console.error("GAS Add Review Error:", error);
      throw new Error(error.message || "Gagal mengirim ulasan");
    }
  },

  // 12. Fetch Activity Logs (Admin Audit Trail)
  getActivityLogs: async (gasUrl: string): Promise<ActivityLog[]> => {
    if (!gasUrl) {
      await new Promise((resolve) => setTimeout(resolve, 300));
      return getLocalStorageDB().logs;
    }
    try {
      const result = await apiFetch(`${gasUrl}?action=getActivityLogs`);
      if (result.success) return result.data;
      throw new Error(result.error || "Gagal memuat log aktivitas");
    } catch (error: any) {
      console.error("GAS Get Logs Error, falling back to Mock:", error);
      return getLocalStorageDB().logs;
    }
  },

  // 13. Create Activity Log (Automatic Administrative Audits)
  addActivityLog: async (gasUrl: string, payload: { action: string; performedBy: string; details: string }): Promise<ActivityLog> => {
    if (!gasUrl) {
      const db = getLocalStorageDB();
      const newLog: ActivityLog = {
        Log_ID: "LOG_" + Date.now(),
        Timestamp: new Date().toISOString(),
        Action: payload.action,
        Performed_By: payload.performedBy,
        Details: payload.details
      };
      db.logs.unshift(newLog);
      saveLocalStorageDB(db);
      return newLog;
    }
    try {
      const result = await apiFetch(gasUrl, {
        method: 'POST',
        body: JSON.stringify({ action: 'addActivityLog', ...payload })
      });
      if (result.success) return result.data;
      throw new Error(result.error || "Gagal mencatat log aktivitas");
    } catch (error: any) {
      console.error("GAS Add Activity Log Error:", error);
      const db = getLocalStorageDB();
      const newLog: ActivityLog = {
        Log_ID: "LOG_" + Date.now(),
        Timestamp: new Date().toISOString(),
        Action: payload.action,
        Performed_By: payload.performedBy,
        Details: payload.details
      };
      db.logs.unshift(newLog);
      saveLocalStorageDB(db);
      return newLog;
    }
  },

  // 14. Track Order (Public)
  trackOrder: async (gasUrl: string, orderId: string): Promise<Order | null> => {
    if (!gasUrl) {
      await new Promise((resolve) => setTimeout(resolve, 500));
      const db = getLocalStorageDB();
      const matchedOrder = db.orders.find((o: any) => 
        String(o.Order_ID).trim().toLowerCase() === String(orderId).trim().toLowerCase()
      );
      return matchedOrder || null;
    }
    try {
      const result = await apiFetch(`${gasUrl}?action=trackOrder&orderId=${orderId}`);
      if (result.success && result.data) {
        return result.data;
      }
      return null;
    } catch (error: any) {
      console.error("GAS Track Order Error, trying local fallback:", error);
      const db = getLocalStorageDB();
      const matchedOrder = db.orders.find((o: any) => 
        String(o.Order_ID).trim().toLowerCase() === String(orderId).trim().toLowerCase()
      );
      return matchedOrder || null;
    }
  }
};
