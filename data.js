const AppData = {
  categories: ["Drinks", "Snacks", "Meals", "Essentials"],
  items: [
    { id: "KOR001", name: "Kimchi Fried Rice", image: "", category: "Meals", price: 180, description: "Savory fried rice with kimchi and egg.", nutritional_info: "Calories: 450", stock: 10, status: "available" },
    { id: "KOR002", name: "Tteokbokki", image: "", category: "Meals", price: 150, description: "Spicy rice cakes in gochujang sauce.", nutritional_info: "Calories: 300", stock: 8, status: "available" },
    { id: "KOR003", name: "Korean Fried Chicken (2pcs)", image: "", category: "Meals", price: 220, description: "Crispy double-fried wings, sweet-spicy glaze.", nutritional_info: "Calories: 520", stock: 5, status: "available" },
    { id: "KOR004", name: "Bibimbap", image: "", category: "Meals", price: 210, description: "Mixed rice with veggies, gochujang, and egg.", nutritional_info: "Calories: 480", stock: 7, status: "available" },
    { id: "KOR005", name: "Soju Bottle", image: "", category: "Drinks", price: 120, description: "Classic Korean spirit. (21+)", nutritional_info: "Alcohol: 16%—Serve responsibly", stock: 12, status: "available" },
    { id: "KOR006", name: "Bingsoo (Dessert)", image: "", category: "Snacks", price: 170, description: "Shaved ice dessert with toppings.", nutritional_info: "Calories: 360", stock: 0, status: "out_of_stock" }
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
    { order_id: "ORD001", user_id: "USER001", items: [ { id: "KOR001", name: "Kimchi Fried Rice", price: 180, qty: 2 } ], subtotal: 360, delivery_fee: 35, total: 395, status: "On the Way", rider_id: "RIDER001", created_at: "2025-11-26 14:20" },
    { order_id: "RES001", user_id: "USER001", type: "reservation", reservation_date: "2025-11-30", reservation_time: "18:30", party_size: 4, notes: "Window seat", status: "Confirmed", created_at: "2025-11-25 09:00" }
  ],
  deliveryStatuses: ["Order Placed", "Preparing", "On the Way", "Delivered"],
  reservationSettings: {
    partySizes: [2, 4, 6, 8, 10],
    availableSlots: ["11:00", "13:00", "17:30", "18:30", "20:00"]
  },
  settings: {
    deliveryFeeDefault: 35,
    paymentMethods: ["GCash", "Other", "Pay Later"],
    categoriesNote: "Meals, Snacks, Drinks, Essentials"
  }
};

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
  module.exports = AppData;
}

