/**
 * NexusGear Shared Types
 */

export interface User {
  User_ID: string;
  Name: string;
  Email: string;
  Phone: string;
  Role: string;
}

export interface Product {
  Product_ID: string;
  Name: string;
  Category: string;
  Price: number | string; // Sheets can return strings for numbers
  Stock: number | string;
  Image_URL: string;
  Description: string;
  Discount_Price?: number | string;
}

export interface CartItem {
  Product_ID: string;
  Name: string;
  Category: string;
  Price: number;
  Stock: number;
  Image_URL: string;
  quantity: number;
}

export interface Order {
  Order_ID: string;
  User_ID: string;
  Order_Date: string;
  Items_JSON: string; // JSON string representation of ordered items
  Total_Amount: number | string;
  Status: 'Pending' | 'Completed';
}

export interface OrderedProduct {
  Product_ID: string;
  Name: string;
  Price: number;
  quantity: number;
  Image_URL?: string;
}

export interface Review {
  Review_ID: string;
  Product_ID: string;
  User_ID: string;
  User_Name: string;
  Rating: number;
  Comment: string;
  Date: string;
}

export interface ActivityLog {
  Log_ID: string;
  Timestamp: string;
  Action: string;
  Performed_By: string;
  Details: string;
}

