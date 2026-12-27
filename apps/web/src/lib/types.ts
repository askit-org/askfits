export type Gender = 'Men' | 'Women';

export type Category = 'Jeans' | 'Shirts' | 'T-Shirts' | 'Jackets';

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  avatar: string;
  role: 'customer' | 'admin';
}

export type OrderStatus =
  | 'Pending'
  | 'Confirmed'
  | 'Packed'
  | 'Shipped'
  | 'Delivered'
  | 'Cancelled';

export type StoreSection = 'thrift' | 'shop';

export interface Product {
  _id?: string;
  id: string;
  brand: string;
  name: string;
  category: string;
  gender: Gender;
  section: StoreSection;
  condition?: string;
  fitNote?: string;
  sizeChart?: string;
  price: number;
  mrp: number;
  discountPercent: number;
  rating: number;
  ratingCount: number;
  sizes: string[];
  colors: string[];
  images: string[];
  description: string;
  tag?: string;
  stock?: number;
  inStock: boolean;
  createdAt?: string;
}

export interface CartItem {
  product: Product;
  size: string;
  section?: string;
  gender?: string;
  category?: string;
  quantity: number;
}

export interface OrderItem {
  productId: string;
  brand: string;
  name: string;
  image: string;
  size: string;
  section?: string;
  gender?: string;
  category?: string;
  quantity: number;
  price: number;
  mrp: number;
}

export interface ShippingAddress {
  fullName: string;
  phone: string;
  email: string;
  street: string;
  city: string;
  state: string;
  pincode: string;
}

export interface Order {
  _id?: string;
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: ShippingAddress;
  items: OrderItem[];
  subtotalMrp: number;
  discountAmount: number;
  couponDiscount: number;
  couponCode?: string;
  deliveryFee: number;
  totalAmount: number;
  paymentMethod: 'COD' | 'RAZORPAY' | 'UPI' | 'CARD';
  paymentStatus?: 'Pending' | 'Paid' | 'Failed';
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  status: OrderStatus;
  createdAt: string;
  updatedAt: string;
}
