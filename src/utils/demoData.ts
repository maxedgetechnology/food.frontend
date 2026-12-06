export interface DemoProduct {
  _id: string;
  name: string;
  price: number;
  featured?: boolean;
  img?: string;
  available?: boolean;
  category?: string;
}

export interface DemoOrder {
  _id: string;
  orderNumber: number;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  items: { name: string; qty: number; price: number }[];
  subtotal: number;
  total: number;
  paymentMethod: string;
  deliveryAddress: string;
  status: "Held" | "Preparing" | "Ready" | "Out For Delivery" | "Completed" | "Cancelled";
  createdAt: string;
  fulfillmentType: string;
  customerNote?: string;
}

export interface DemoCustomer {
  id: string;
  name: string;
  email: string;
  phone: string;
  ordersCount: number;
  totalSpend: number;
  joinedAt: string;
}

export interface DemoPromotion {
  id: string;
  code: string;
  discountType: "percentage" | "flat";
  value: number;
  active: boolean;
  minSpend?: number;
}

// 25 sample products spanning categories
export const DEMO_PRODUCTS: DemoProduct[] = [
  { _id: "p1", name: "Classic Bacon Cheeseburger", price: 12.99, featured: true, available: true, category: "Burgers", img: "photo-1568901346375-23c9450c58cd" },
  { _id: "p2", name: "Truffle Mushroom Burger", price: 14.50, featured: true, available: true, category: "Burgers", img: "photo-1586190848861-99aa4a171e90" },
  { _id: "p3", name: "Spicy Jalapeno Burger", price: 13.20, featured: false, available: true, category: "Burgers", img: "photo-1525059696034-4967a8e1dca2" },
  { _id: "p4", name: "Avocado Turkey Burger", price: 13.99, featured: false, available: true, category: "Burgers", img: "photo-1513185158878-8d8c2a2a3c3e" },
  { _id: "p5", name: "Vegan Beyond Burger", price: 14.99, featured: true, available: true, category: "Burgers", img: "photo-1585238342024-78d387f4a707" },
  
  { _id: "p6", name: "Margherita Woodfired Pizza", price: 11.50, featured: true, available: true, category: "Pizza", img: "photo-1574071318508-1cdbab80d002" },
  { _id: "p7", name: "Double Pepperoni Feast", price: 13.99, featured: true, available: true, category: "Pizza", img: "photo-1628840042765-356cda07504e" },
  { _id: "p8", name: "BBQ Chicken & Red Onion", price: 14.50, featured: false, available: true, category: "Pizza", img: "photo-1565299624946-b28f40a0ae38" },
  { _id: "p9", name: "Garden Veggie Deluxe", price: 12.99, featured: false, available: true, category: "Pizza", img: "photo-1571066811602-71683a3f680d" },
  { _id: "p10", name: "Prosciutto & Arugula Pizza", price: 15.50, featured: false, available: true, category: "Pizza", img: "photo-1534308983496-4fabb1a015ee" },

  { _id: "p11", name: "Crispy Sweet Potato Fries", price: 4.99, featured: false, available: true, category: "Sides", img: "photo-1585109649139-366815a0d713" },
  { _id: "p12", name: "Loaded Cheese Fries", price: 6.50, featured: true, available: true, category: "Sides", img: "photo-1576107232684-1279f390859f" },
  { _id: "p13", name: "Garlic Parmesan Wings", price: 8.99, featured: true, available: true, category: "Sides", img: "photo-1567620832903-9fc6debc209f" },
  { _id: "p14", name: "Classic Caesar Salad", price: 9.50, featured: false, available: true, category: "Sides", img: "photo-1550304943-4f24f54ddde9" },
  { _id: "p15", name: "Mozzarella Dippers", price: 5.99, featured: false, available: true, category: "Sides", img: "photo-1531749668029-2db88e4b76c0" },

  { _id: "p16", name: "Artisan Cappuccino", price: 3.80, featured: false, available: true, category: "Drinks", img: "photo-1509042239860-f550ce710b93" },
  { _id: "p17", name: "Iced Caramel Macchiato", price: 4.50, featured: false, available: true, category: "Drinks", img: "photo-1485808191679-5f86510681a2" },
  { _id: "p18", name: "Fresh Strawberry Lemonade", price: 4.20, featured: true, available: true, category: "Drinks", img: "photo-1513558161293-cdaf765ed2fd" },
  { _id: "p19", name: "Organic Matcha Latte", price: 4.80, featured: false, available: true, category: "Drinks", img: "photo-1536256263959-770b48d82b0a" },
  { _id: "p20", name: "Craft Ginger Beer", price: 3.50, featured: false, available: true, category: "Drinks", img: "photo-1622483767028-3f66f32aef97" },

  { _id: "p21", name: "Warm Chocolate Lava Cake", price: 7.99, featured: true, available: true, category: "Desserts", img: "photo-1606313564200-e75d5e30476c" },
  { _id: "p22", name: "New York Cheesecake", price: 6.99, featured: false, available: true, category: "Desserts", img: "photo-1533134242443-d4fd215305ad" },
  { _id: "p23", name: "Red Velvet Waffles", price: 8.50, featured: true, available: true, category: "Desserts", img: "photo-1565958011703-44f9829ba187" },
  { _id: "p24", name: "Churros with Dulce de Leche", price: 6.20, featured: false, available: true, category: "Desserts", img: "photo-1578985545062-69928b1d9587" },
  { _id: "p25", name: "Double Chocolate Brownie", price: 4.99, featured: false, available: true, category: "Desserts", img: "photo-1606313564200-e75d5e30476c" }
];

// Sample Orders with staggered times relative to today
const createRelativeDate = (hoursAgo: number) => {
  const d = new Date();
  d.setHours(d.getHours() - hoursAgo);
  return d.toISOString();
};

export const DEMO_ORDERS: DemoOrder[] = [
  {
    _id: "o1",
    orderNumber: 3004,
    customerName: "Sarah Jenkins",
    customerPhone: "+44 7700 900077",
    customerEmail: "sarah.j@example.com",
    items: [
      { name: "Classic Bacon Cheeseburger", qty: 2, price: 12.99 },
      { name: "Loaded Cheese Fries", qty: 1, price: 6.50 },
      { name: "Fresh Strawberry Lemonade", qty: 2, price: 4.20 }
    ],
    subtotal: 36.68,
    total: 36.68,
    paymentMethod: "Stripe",
    deliveryAddress: "12 Baker Street, London NW1 6XE",
    status: "Completed",
    createdAt: createRelativeDate(1),
    fulfillmentType: "Delivery",
    customerNote: "Please ring doorbell twice."
  },
  {
    _id: "o2",
    orderNumber: 3003,
    customerName: "David Miller",
    customerPhone: "+44 7700 900144",
    customerEmail: "david.miller@example.com",
    items: [
      { name: "Double Pepperoni Feast", qty: 1, price: 13.99 },
      { name: "Garlic Parmesan Wings", qty: 1, price: 8.99 },
      { name: "Craft Ginger Beer", qty: 1, price: 3.50 }
    ],
    subtotal: 26.48,
    total: 26.48,
    paymentMethod: "Paystack",
    deliveryAddress: "Apartment 4B, 55 Wardour Street, W1D 6QF",
    status: "Preparing",
    createdAt: createRelativeDate(0.5),
    fulfillmentType: "Delivery"
  },
  {
    _id: "o3",
    orderNumber: 3002,
    customerName: "Emily Watson",
    customerPhone: "+44 7700 900255",
    customerEmail: "emily.w@example.com",
    items: [
      { name: "Vegan Beyond Burger", qty: 1, price: 14.99 },
      { name: "Crispy Sweet Potato Fries", qty: 1, price: 4.99 },
      { name: "Organic Matcha Latte", qty: 1, price: 4.80 }
    ],
    subtotal: 24.78,
    total: 24.78,
    paymentMethod: "Direct Bank Transfer",
    deliveryAddress: "Not Applicable",
    status: "Ready",
    createdAt: createRelativeDate(2),
    fulfillmentType: "Pickup"
  },
  {
    _id: "o4",
    orderNumber: 3001,
    customerName: "Michael Chang",
    customerPhone: "+44 7700 900599",
    customerEmail: "m.chang@example.com",
    items: [
      { name: "Truffle Mushroom Burger", qty: 1, price: 14.50 },
      { name: "Warm Chocolate Lava Cake", qty: 1, price: 7.99 }
    ],
    subtotal: 22.49,
    total: 22.49,
    paymentMethod: "Pay on Delivery",
    deliveryAddress: "104 Piccadilly, London W1J 7ND",
    status: "Held",
    createdAt: createRelativeDate(4),
    fulfillmentType: "Delivery"
  },
  {
    _id: "o5",
    orderNumber: 3000,
    customerName: "Jessica Taylor",
    customerPhone: "+44 7700 900888",
    customerEmail: "jess.t@example.com",
    items: [
      { name: "Margherita Woodfired Pizza", qty: 2, price: 11.50 },
      { name: "Double Chocolate Brownie", qty: 2, price: 4.99 }
    ],
    subtotal: 32.98,
    total: 32.98,
    paymentMethod: "Stripe",
    deliveryAddress: "88 Kingsway, London WC2B 6AA",
    status: "Completed",
    createdAt: createRelativeDate(28),
    fulfillmentType: "Delivery"
  }
];

// Sample Customers list
export const DEMO_CUSTOMERS: DemoCustomer[] = [
  { id: "c1", name: "Sarah Jenkins", email: "sarah.j@example.com", phone: "+44 7700 900077", ordersCount: 5, totalSpend: 154.20, joinedAt: createRelativeDate(240) },
  { id: "c2", name: "David Miller", email: "david.miller@example.com", phone: "+44 7700 900144", ordersCount: 3, totalSpend: 82.50, joinedAt: createRelativeDate(180) },
  { id: "c3", name: "Emily Watson", email: "emily.w@example.com", phone: "+44 7700 900255", ordersCount: 8, totalSpend: 210.45, joinedAt: createRelativeDate(300) },
  { id: "c4", name: "Michael Chang", email: "m.chang@example.com", phone: "+44 7700 900599", ordersCount: 1, totalSpend: 22.49, joinedAt: createRelativeDate(4) }
];

// Sample Promotions
export const DEMO_PROMOTIONS: DemoPromotion[] = [
  { id: "pr1", code: "WELCOME50", discountType: "percentage", value: 50, active: true, minSpend: 10 },
  { id: "pr2", code: "FREESHIP", discountType: "flat", value: 5, active: true },
  { id: "pr3", code: "BURGERTUESDAY", discountType: "percentage", value: 15, active: false, minSpend: 20 }
];
