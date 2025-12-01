const AppData = {
  categories: ["Eunhye Specials", "Noodles/Sides", "Unli", "Drinks"],
  items: [
    // ============================
    // EUNHYE SPECIALS
    // ============================
    { id: "SPECIAL001", name: "Bibimbap", category: "Eunhye Specials", price: { bowl: 69, regular: 129, large: 129 }, options: [], image: "", status: "available" },
    { id: "SPECIAL002", name: "Bulgogi", category: "Eunhye Specials", price: { bowl: 99, regular: 99, large: 149 }, options: [], image: "", status: "available" },
    { id: "SPECIAL003", name: "Dakgangjeong", category: "Eunhye Specials", price: { bowl: 99, regular: 129, large: 149 }, options: [], image: "", status: "available" },
    { id: "SPECIAL004", name: "Samgyup To Go", category: "Eunhye Specials", price: { regular: 99, large: 129 }, options: [], image: "", status: "available" },
    { id: "SPECIAL005", name: "Sizzling Sisig", category: "Eunhye Specials", price: 99, options: ["Pork", "Beef", "Bangus", "Tuna"], image: "", status: "available" },
    { id: "SPECIAL006", name: "Silog", category: "Eunhye Specials", price: 75, options: ["Spam", "Hotdog", "Longganisa", "Tocino", "Corned Beef"], image: "", status: "available" },
    { id: "SPECIAL007", name: "Chicken Inasal / Ayam Madura", category: "Eunhye Specials", price: 119, options: [], image: "", status: "available" },
    { id: "SPECIAL008", name: "Bulgogi Kimchi Rice Bowl", category: "Eunhye Specials", price: 85, options: [], image: "", status: "available" },

    // ============================
    // NOODLES, RICE CAKES & SIDES
    // ============================
    { id: "NOODLE001", name: "Ramyun", category: "Noodles/Sides", price: { regular: 55, large: 85 }, options: [], image: "", status: "available" },
    { id: "NOODLE002", name: "Samyang", category: "Noodles/Sides", price: 99, options: [], image: "", status: "available" },
    { id: "NOODLE003", name: "Japchae", category: "Noodles/Sides", price: { regular: 109, large: 129 }, options: [], image: "", status: "available" },
    { id: "NOODLE004", name: "Tteokbokki", category: "Noodles/Sides", price: 99, options: [], image: "", status: "available" },
    { id: "NOODLE005", name: "Kimbap", category: "Noodles/Sides", price: 89, options: [], image: "", status: "available" },
    { id: "NOODLE006", name: "Dumplings", category: "Noodles/Sides", price: 35, options: [], image: "", status: "available" },

    // ============================
    // UNLIS
    // ============================
    { id: "UNLI001", name: "UNLI Pinoy Streetfoods", category: "Unli", price: 119, options: [], image: "", status: "available" },
    { id: "UNLI002", name: "UNLI Pork Samgyupsal", category: "Unli", price: 199, options: [], image: "", status: "available" },
    { id: "UNLI003", name: "UNLI Chicken Wings", category: "Unli", price: 229, options: [], image: "", status: "available" },
    { id: "UNLI004", name: "UNLI Samgyup with Chicken Wings", category: "Unli", price: 269, options: [], image: "", status: "available" },
    { id: "UNLI005", name: "Samgyupsal Set", category: "Unli", price: 499, options: [], image: "", status: "available" },

    // ============================
    // DRINKS
    // ============================
    { id: "DRINK001", name: "Lemon Iced Tea", category: "Drinks", price: { pitcher: 120, glass: 30 }, options: [], image: "", status: "available" },
    { id: "DRINK002", name: "Fresh Lemonade", category: "Drinks", price: { pitcher: 120, glass: 60 }, options: [], image: "", status: "available" },
    { id: "DRINK003", name: "Soft Drinks", category: "Drinks", price: { can: 40 }, options: ["Coke", "Sprite", "Royal"], image: "", status: "available" },
    { id: "DRINK004", name: "Juice", category: "Drinks", price: 40, options: ["Pineapple", "Orange", "Mango"], image: "", status: "available" },
    { id: "DRINK005", name: "Couple Frappe", category: "Drinks", price: 99, options: ["Cookie Crumble", "Dark Chocolate", "Chocolate", "Blueberry", "Strawberry", "Oreo", "Mocha", "Caramel", "Matcha", "Taro"], image: "", status: "available" }
  ],
  users: [
    { id: "USER001", username: "angelo", password: "1234", fullname: "Anghelo James", address: "Balanga City", contact: "09123456789", saved_addresses: [ { label: "Home", details: "Balanga City, Bataan" } ] }
  ],
  admins: [
    { id: "ADMIN001", username: "admin", password: "admin123", fullname: "Manager Eun-hye" }
  ],
  riders: [
    { id: "RIDER001", name: "Park Ji-hoon", contact: "09981234567" },
    { id: "RIDER002", name: "Lee Min-seo", contact: "09971234567" },
    { id: "RIDER003", name: "Choi Hana", contact: "09961234567" }
  ],
  orders: [
    // Delivery Orders
    { 
      order_id: "ORD001", 
      user_id: "USER001", 
      items: [ 
        { id: "SPECIAL001", name: "Bibimbap", price: 129, qty: 1, size: "regular" },
        { id: "NOODLE001", name: "Ramyun", price: 85, qty: 1, size: "large" },
        { id: "DRINK003", name: "Soft Drinks", price: 40, qty: 2, option: "Coke" }
      ], 
      subtotal: 294, 
      delivery_fee: 35, 
      total: 329, 
      status: "Delivered", 
      rider_id: "RIDER001", 
      payment_method: "GCash",
      created_at: "2025-01-15 10:30" 
    },
    { 
      order_id: "ORD002", 
      user_id: "USER001", 
      items: [ 
        { id: "SPECIAL005", name: "Sizzling Sisig", price: 99, qty: 1, option: "Pork" },
        { id: "SPECIAL006", name: "Silog", price: 75, qty: 2, option: "Tocino" },
        { id: "DRINK005", name: "Couple Frappe", price: 99, qty: 1, option: "Chocolate" }
      ], 
      subtotal: 348, 
      delivery_fee: 35, 
      total: 383, 
      status: "Preparing", 
      rider_id: "", 
      payment_method: "Pay Later",
      created_at: "2025-01-15 12:15" 
    },
    { 
      order_id: "ORD003", 
      user_id: "USER001", 
      items: [ 
        { id: "SPECIAL002", name: "Bulgogi", price: 149, qty: 1, size: "large" },
        { id: "NOODLE003", name: "Japchae", price: 129, qty: 1, size: "large" },
        { id: "DRINK001", name: "Lemon Iced Tea", price: 30, qty: 2, size: "glass" }
      ], 
      subtotal: 338, 
      delivery_fee: 35, 
      total: 373, 
      status: "On the Way", 
      rider_id: "RIDER002", 
      payment_method: "GCash",
      created_at: "2025-01-15 11:45" 
    },
    { 
      order_id: "ORD004", 
      user_id: "USER001", 
      items: [ 
        { id: "UNLI001", name: "UNLI Pinoy Streetfoods", price: 119, qty: 1 },
        { id: "DRINK002", name: "Fresh Lemonade", price: 60, qty: 1, size: "glass" },
        { id: "NOODLE005", name: "Kimbap", price: 89, qty: 1 }
      ], 
      subtotal: 268, 
      delivery_fee: 35, 
      total: 303, 
      status: "Order Placed", 
      rider_id: "", 
      payment_method: "Other",
      created_at: "2025-01-15 13:20" 
    },
    { 
      order_id: "ORD005", 
      user_id: "USER001", 
      items: [ 
        { id: "SPECIAL007", name: "Chicken Inasal / Ayam Madura", price: 119, qty: 2 },
        { id: "NOODLE006", name: "Dumplings", price: 35, qty: 3 },
        { id: "DRINK004", name: "Juice", price: 40, qty: 2, option: "Mango" }
      ], 
      subtotal: 408, 
      delivery_fee: 35, 
      total: 443, 
      status: "Order Placed", 
      rider_id: "", 
      payment_method: "GCash",
      created_at: "2025-01-15 13:45" 
    },
    // Reservation
    { 
      order_id: "RES001", 
      user_id: "USER001", 
      type: "reservation", 
      reservation_date: "2025-01-20", 
      reservation_time: "18:30", 
      party_size: 4, 
      notes: "Window seat preferred", 
      status: "Confirmed", 
      created_at: "2025-01-15 09:00" 
    }
  ],
  deliveryStatuses: ["Order Placed", "Preparing", "On the Way", "Delivered"],
  reservationSettings: {
    partySizes: [2, 4, 6, 8, 10],
    availableSlots: ["11:00", "13:00", "17:30", "18:30", "20:00"]
  },
  settings: {
    deliveryFeeDefault: 35,
    paymentMethods: ["GCash", "Other", "Pay Later"],
    categoriesNote: "Eunhye Specials, Noodles/Sides, Unli, Drinks"
  }
};

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
  module.exports = AppData;
}

