/**
 * TechVerse Komputer — Google Apps Script Backend API
 * Act as a RESTful API for TechVerse E-Commerce (database: Google Sheets)
 * Handles: Users, Products, Orders, Reviews, and Activity Logs (Audit Trail)
 */

function doGet(e) {
  var response = {};
  try {
    var action = e.parameter.action;
    var sheet = SpreadsheetApp.getActiveSpreadsheet();
    
    // Auto-initialize tables if they don't exist
    initializeDatabase(sheet);
    
    if (action === "getProducts") {
      response = { success: true, data: getProducts(sheet) };
    } else if (action === "getOrders") {
      var userId = e.parameter.userId;
      if (!userId) {
        response = { success: false, error: "userId parameter is required" };
      } else {
        response = { success: true, data: getOrders(sheet, userId) };
      }
    } else if (action === "getAllOrders") {
      response = { success: true, data: getAllOrders(sheet) };
    } else if (action === "getActivityLogs") {
      response = { success: true, data: getActivityLogs(sheet) };
    } else if (action === "getReviews") {
      var productId = e.parameter.productId;
      if (!productId) {
        response = { success: false, error: "productId parameter is required" };
      } else {
        response = { success: true, data: getReviews(sheet, productId) };
      }
    } else if (action === "trackOrder") {
      var orderId = e.parameter.orderId;
      if (!orderId) {
        response = { success: false, error: "orderId parameter is required" };
      } else {
        response = trackOrder(sheet, orderId);
      }
    } else {
      response = { success: false, error: "Invalid GET Action: " + action };
    }
  } catch (error) {
    response = { success: false, error: error.toString() };
  }
  
  return ContentService.createTextOutput(JSON.stringify(response))
    .setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  var response = {};
  try {
    var sheet = SpreadsheetApp.getActiveSpreadsheet();
    initializeDatabase(sheet);
    
    var postData = JSON.parse(e.postData.contents);
    var action = postData.action;
    
    if (action === "register") {
      response = registerUser(sheet, postData);
    } else if (action === "login") {
      response = loginUser(sheet, postData);
    } else if (action === "createOrder") {
      response = createOrder(sheet, postData);
    } else if (action === "updateOrderStatus") {
      response = updateOrderStatus(sheet, postData);
    } else if (action === "addProduct") {
      response = addProduct(sheet, postData);
    } else if (action === "updateProduct") {
      response = updateProduct(sheet, postData);
    } else if (action === "addActivityLog") {
      response = addActivityLog(sheet, postData);
    } else if (action === "addReview") {
      response = addReview(sheet, postData);
    } else {
      response = { success: false, error: "Invalid POST Action: " + action };
    }
  } catch (error) {
    response = { success: false, error: error.toString() };
  }
  
  return ContentService.createTextOutput(JSON.stringify(response))
    .setMimeType(ContentService.MimeType.JSON);
}

// Ensure all sheets exist and populate with sample data if empty
function initializeDatabase(sheet) {
  var usersSheet = sheet.getSheetByName("Users");
  if (!usersSheet) {
    usersSheet = sheet.insertSheet("Users");
    usersSheet.appendRow(["User_ID", "Name", "Email", "Password", "Phone", "Role"]);
  }
  if (usersSheet.getLastRow() <= 1) {
    usersSheet.appendRow(["USR_ADMIN", "Admin TechVerse", "admin@techverse.com", "admin", "08123456789", "Admin"]);
    usersSheet.appendRow(["USR_CUSTOMER", "Pelanggan TechVerse", "user@techverse.com", "user", "08129876543", "User"]);
  }
  
  var productsSheet = sheet.getSheetByName("Products");
  if (!productsSheet) {
    productsSheet = sheet.insertSheet("Products");
    productsSheet.appendRow(["Product_ID", "Name", "Category", "Price", "Stock", "Image_URL", "Description", "Discount_Price"]);
    populateSampleProducts(productsSheet);
  }
  
  var ordersSheet = sheet.getSheetByName("Orders");
  if (!ordersSheet) {
    ordersSheet = sheet.insertSheet("Orders");
    ordersSheet.appendRow(["Order_ID", "User_ID", "Order_Date", "Items_JSON", "Total_Amount", "Status"]);
  }

  var reviewsSheet = sheet.getSheetByName("Reviews");
  if (!reviewsSheet) {
    reviewsSheet = sheet.insertSheet("Reviews");
    reviewsSheet.appendRow(["Review_ID", "Product_ID", "User_ID", "User_Name", "Rating", "Comment", "Date"]);
  }

  var logsSheet = sheet.getSheetByName("Logs");
  if (!logsSheet) {
    logsSheet = sheet.insertSheet("Logs");
    logsSheet.appendRow(["Log_ID", "Timestamp", "Action", "Performed_By", "Details"]);
  }
}

// 1. Fetch all products
function getProducts(sheet) {
  var s = sheet.getSheetByName("Products");
  var data = s.getDataRange().getValues();
  if (data.length <= 1) return [];
  
  var headers = data[0];
  var list = [];
  
  for (var i = 1; i < data.length; i++) {
    var row = data[i];
    var item = {};
    for (var j = 0; j < headers.length; j++) {
      item[headers[j]] = row[j];
    }
    list.push(item);
  }
  return list;
}

// 2. Fetch orders of a specific user
function getOrders(sheet, userId) {
  var s = sheet.getSheetByName("Orders");
  var data = s.getDataRange().getValues();
  if (data.length <= 1) return [];
  
  var headers = data[0];
  var list = [];
  
  for (var i = 1; i < data.length; i++) {
    var row = data[i];
    if (String(row[1]) === String(userId)) { // User_ID column is column index 1
      var item = {};
      for (var j = 0; j < headers.length; j++) {
        item[headers[j]] = row[j];
      }
      list.push(item);
    }
  }
  return list;
}

// 3. Fetch all orders (Admin View)
function getAllOrders(sheet) {
  var s = sheet.getSheetByName("Orders");
  var data = s.getDataRange().getValues();
  if (data.length <= 1) return [];
  
  var headers = data[0];
  var list = [];
  
  for (var i = 1; i < data.length; i++) {
    var row = data[i];
    var item = {};
    for (var j = 0; j < headers.length; j++) {
      item[headers[j]] = row[j];
    }
    list.push(item);
  }
  
  // Sort by date descending
  list.sort(function(a, b) {
    return new Date(b.Order_Date) - new Date(a.Order_Date);
  });
  return list;
}

// 4. Fetch all activity logs (Admin View)
function getActivityLogs(sheet) {
  var s = sheet.getSheetByName("Logs");
  var data = s.getDataRange().getValues();
  if (data.length <= 1) return [];
  
  var headers = data[0];
  var list = [];
  
  for (var i = 1; i < data.length; i++) {
    var row = data[i];
    var item = {};
    for (var j = 0; j < headers.length; j++) {
      item[headers[j]] = row[j];
    }
    list.push(item);
  }
  
  // Sort by timestamp descending
  list.sort(function(a, b) {
    return new Date(b.Timestamp) - new Date(a.Timestamp);
  });
  return list;
}

// 5. Fetch reviews of a product
function getReviews(sheet, productId) {
  var s = sheet.getSheetByName("Reviews");
  var data = s.getDataRange().getValues();
  if (data.length <= 1) return [];
  
  var headers = data[0];
  var list = [];
  
  for (var i = 1; i < data.length; i++) {
    var row = data[i];
    if (String(row[1]) === String(productId)) { // Product_ID column is index 1
      var item = {};
      for (var j = 0; j < headers.length; j++) {
        item[headers[j]] = row[j];
      }
      list.push(item);
    }
  }
  return list;
}

// 6. Track order by ID
function trackOrder(sheet, orderId) {
  var s = sheet.getSheetByName("Orders");
  var data = s.getDataRange().getValues();
  if (data.length <= 1) return { success: false, error: "Order not found" };
  
  var headers = data[0];
  
  for (var i = 1; i < data.length; i++) {
    var row = data[i];
    if (String(row[0]).trim().toLowerCase() === String(orderId).trim().toLowerCase()) {
      var item = {};
      for (var j = 0; j < headers.length; j++) {
        item[headers[j]] = row[j];
      }
      return { success: true, data: item };
    }
  }
  return { success: false, error: "Order not found" };
}

// 7. Register a new user
function registerUser(sheet, payload) {
  var s = sheet.getSheetByName("Users");
  var data = s.getDataRange().getValues();
  
  // Check if email already exists
  for (var i = 1; i < data.length; i++) {
    if (data[i][2] === payload.email) {
      return { success: false, error: "Email sudah terdaftar" };
    }
  }
  
  var userId = "USR_" + new Date().getTime();
  var name = payload.name;
  var email = payload.email;
  var password = payload.password;
  var phone = payload.phone;
  
  // Set first registered user as Admin for test-friendly capability, else default to User
  var role = data.length <= 1 ? "Admin" : "User";
  if (email.toLowerCase().indexOf("admin") > -1) {
    role = "Admin";
  }
  
  s.appendRow([userId, name, email, password, phone, role]);
  
  return {
    success: true,
    data: {
      User_ID: userId,
      Name: name,
      Email: email,
      Phone: phone,
      Role: role
    }
  };
}

// 8. User Login verification
function loginUser(sheet, payload) {
  var s = sheet.getSheetByName("Users");
  var data = s.getDataRange().getValues();
  
  for (var i = 1; i < data.length; i++) {
    var row = data[i];
    if (row[2] === payload.email && String(row[3]) === String(payload.password)) {
      return {
        success: true,
        data: {
          User_ID: row[0],
          Name: row[1],
          Email: row[2],
          Phone: row[4],
          Role: row[5]
        }
      };
    }
  }
  
  return { success: false, error: "Email atau kata sandi tidak valid" };
}

// 9. Checkout & create order
function createOrder(sheet, payload) {
  var s = sheet.getSheetByName("Orders");
  var orderId = "ORD_" + new Date().getTime();
  var userId = payload.userId;
  var orderDate = new Date().toISOString();
  var itemsJson = JSON.stringify(payload.items);
  var totalAmount = payload.totalAmount;
  var status = "Pending";
  
  s.appendRow([orderId, userId, orderDate, itemsJson, totalAmount, status]);
  
  // Auto-deduct stock
  try {
    var prodSheet = sheet.getSheetByName("Products");
    var prodData = prodSheet.getDataRange().getValues();
    
    for (var k = 0; k < payload.items.length; k++) {
      var orderedItem = payload.items[k];
      for (var m = 1; m < prodData.length; m++) {
        if (String(prodData[m][0]) === String(orderedItem.Product_ID)) {
          var currentStock = parseInt(prodData[m][4]);
          var newStock = Math.max(0, currentStock - orderedItem.quantity);
          prodSheet.getRange(m + 1, 5).setValue(newStock); // Stock is column 5
          
          // Trigger low stock warning email & append to admin logs if <= 5 units left
          if (newStock <= 5) {
            var productName = prodData[m][1];
            sendLowStockEmail(productName, newStock);
            
            // Log warning
            addActivityLog(sheet, {
              action: "Low Stock Alert",
              performedBy: "System",
              details: "Peringatan: Stok produk \"" + productName + "\" menipis (Sisa stok: " + newStock + ")."
            });
          }
          break;
        }
      }
    }
  } catch (err) {
    // Non-blocking catch to ensure successful checkout output
  }
  
  return {
    success: true,
    data: {
      Order_ID: orderId,
      Total_Amount: totalAmount
    }
  };
}

// 10. Update Order Status (Admin)
function updateOrderStatus(sheet, payload) {
  var s = sheet.getSheetByName("Orders");
  var data = s.getDataRange().getValues();
  var orderId = payload.orderId;
  var status = payload.status;
  
  for (var i = 1; i < data.length; i++) {
    if (String(data[i][0]) === String(orderId)) {
      s.getRange(i + 1, 6).setValue(status); // Status is column 6 (index 5)
      return { success: true };
    }
  }
  return { success: false, error: "Pesanan tidak ditemukan" };
}

// 11. Add a new product (Admin)
function addProduct(sheet, payload) {
  var s = sheet.getSheetByName("Products");
  var productId = "PROD_" + new Date().getTime();
  var name = payload.Name;
  var category = payload.Category;
  var price = payload.Price;
  var stock = payload.Stock;
  var imageUrl = payload.Image_URL || 'https://images.unsplash.com/photo-1527689368864-3a821dbccc34?q=80&w=600&auto=format&fit=crop';
  var description = payload.Description || '';
  var discountPrice = payload.Discount_Price !== undefined && payload.Discount_Price !== null && payload.Discount_Price !== "" ? payload.Discount_Price : '';
  
  s.appendRow([productId, name, category, price, stock, imageUrl, description, discountPrice]);
  
  var newProd = {
    Product_ID: productId,
    Name: name,
    Category: category,
    Price: price,
    Stock: stock,
    Image_URL: imageUrl,
    Description: description,
    Discount_Price: discountPrice
  };
  
  return {
    success: true,
    data: newProd
  };
}

// 12. Update an existing product (Admin)
function updateProduct(sheet, payload) {
  var s = sheet.getSheetByName("Products");
  var data = s.getDataRange().getValues();
  var productId = payload.Product_ID;
  
  for (var i = 1; i < data.length; i++) {
    if (String(data[i][0]) === String(productId)) {
      s.getRange(i + 1, 2).setValue(payload.Name);
      s.getRange(i + 1, 3).setValue(payload.Category);
      s.getRange(i + 1, 4).setValue(payload.Price);
      s.getRange(i + 1, 5).setValue(payload.Stock);
      s.getRange(i + 1, 6).setValue(payload.Image_URL);
      s.getRange(i + 1, 7).setValue(payload.Description);
      s.getRange(i + 1, 8).setValue(payload.Discount_Price !== undefined && payload.Discount_Price !== null ? payload.Discount_Price : '');
      
      return {
        success: true,
        data: payload
      };
    }
  }
  return { success: false, error: "Produk tidak ditemukan" };
}

// 13. Append activity log
function addActivityLog(sheet, payload) {
  var s = sheet.getSheetByName("Logs");
  var logId = "LOG_" + new Date().getTime() + "_" + Math.floor(Math.random() * 1000);
  var timestamp = new Date().toISOString();
  var action = payload.action;
  var performedBy = payload.performedBy;
  var details = payload.details;
  
  s.appendRow([logId, timestamp, action, performedBy, details]);
  
  return {
    success: true,
    data: {
      Log_ID: logId,
      Timestamp: timestamp,
      Action: action,
      Performed_By: performedBy,
      Details: details
    }
  };
}

// 14. Append a verified review
function addReview(sheet, payload) {
  var s = sheet.getSheetByName("Reviews");
  var reviewId = "REV_" + new Date().getTime();
  var productId = payload.productId;
  var userId = payload.userId;
  var userName = payload.userName;
  var rating = payload.rating;
  var comment = payload.comment;
  var date = new Date().toISOString();
  
  s.appendRow([reviewId, productId, userId, userName, rating, comment, date]);
  
  return {
    success: true,
    data: {
      Review_ID: reviewId,
      Product_ID: productId,
      User_ID: userId,
      User_Name: userName,
      Rating: rating,
      Comment: comment,
      Date: date
    }
  };
}

// Pre-populate sheet with initial tech products
function populateSampleProducts(sheet) {
  var samples = [
    ["PROD_1", "Apex Pro TKL Mechanical Keyboard", "Keyboard", "3299000", "15", "https://images.unsplash.com/photo-1618384887929-16ec33fab9ef?q=80&w=600&auto=format&fit=crop", "SteelSeries Apex Pro TKL with OmniPoint adjustable mechanical switches, OLED smart display, and premium magnetic wrist rest.", "2999000"],
    ["PROD_2", "Logitech G Pro X Superlight 2", "Mouse", "2399000", "20", "https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7?q=80&w=600&auto=format&fit=crop", "The champion of wireless gaming mice. LIGHTSPEED wireless, HERO 2 sensor, and featherweight design under 60 grams.", "2199000"],
    ["PROD_3", "ASUS ROG Swift OLED PG27AQDM", "Monitor", "16499000", "5", "https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?q=80&w=600&auto=format&fit=crop", "27-inch 1440p OLED gaming monitor featuring a blazingly fast 240Hz refresh rate, 0.03ms response time, and intelligent cooling design.", ""],
    ["PROD_4", "HyperX Cloud III Wireless Headset", "Audio", "1999000", "12", "https://images.unsplash.com/photo-1546435770-a3e426bf472b?q=80&w=600&auto=format&fit=crop", "Legendary comfort meets wireless freedom. Signature memory foam, DTS Headphone:X Spatial Audio, and up to 120-hour battery life.", "1799000"],
    ["PROD_5", "Intel Core i9-14900K Processor", "Components", "9899000", "8", "https://images.unsplash.com/photo-1591405351990-4726e331f141?q=80&w=600&auto=format&fit=crop", "Intel 14th Gen Desktop Processor. 24 Cores (8 P-cores + 16 E-cores), up to 6.0 GHz out of the box, unlocked for enthusiast performance.", ""],
    ["PROD_6", "ROG Strix GeForce RTX 4080 Super", "Components", "21499000", "4", "https://images.unsplash.com/photo-1591488320449-011701bb6704?q=80&w=600&auto=format&fit=crop", "ASUS ROG Strix NVIDIA GeForce RTX 4080 Super OC Edition 16GB GDDR6X, engineered with Axial-tech fans, high-rigidity frame, and Aura Sync RGB.", "19999000"]
  ];
  
  for (var i = 0; i < samples.length; i++) {
    sheet.appendRow(samples[i]);
  }
}

// Mail alerts for low stock
function sendLowStockEmail(productName, currentStock) {
  try {
    var adminEmail = "admin@techverse.com";
    var subject = "Low Stock Alert: " + productName;
    var body = "Alert! The product '" + productName + "' is running low on stock.\n\n" +
               "Current Stock Quantity: " + currentStock + "\n\n" +
               "Please replenish the inventory soon.";
    MailApp.sendEmail(adminEmail, subject, body);
  } catch (e) {
    // Suppress email warnings to guarantee user checkout doesn't fail on email server configuration
  }
}
