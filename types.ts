export enum UserRole {
  CUSTOMER = 'CUSTOMER',
  CHEF = 'CHEF',
  CORPORATE = 'CORPORATE'
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar?: string;
}

export enum ItemType {
  MEAL = 'MEAL',
  GROCERY = 'GROCERY',
  BULK = 'BULK'
}

export interface Chef {
  id: string;
  name: string;
  specialty: string;
  rating: number;
  image: string;
  isLive: boolean;
  bio: string;
  location: string;
  followers: number;
}

export interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: number;
  image: string;
  chefId: string;
  chefName: string;
  type: ItemType;
  rating: number;
  prepTime: string;
}

export interface LiveSession {
  id: string;
  chefId: string;
  title: string;
  viewers: number;
  featuredItemId: string; // The dish being cooked
  thumbnail: string;
}

export interface OrderItem extends MenuItem {
  quantity: number;
}

export interface Order {
  id: string;
  items: OrderItem[];
  total: number;
  status: 'pending' | 'preparing' | 'delivering' | 'delivered' | 'cancelled';
  driverLocation?: { lat: number; lng: number };
  timestamp: number;
}

export interface Comment {
  id: string;
  user: string;
  text: string;
}

export interface Review {
  id: string;
  userName: string;
  userAvatar: string;
  rating: number;
  text: string;
  timestamp: number;
}

export interface AppNotification {
  id: string;
  title: string;
  body: string;
  type: 'info' | 'success' | 'alert' | 'promo';
  timestamp: number;
}

export interface SavingsPot {
  id: string;
  title: string;
  targetAmount: number;
  currentAmount: number;
  interestRate: number; // Annual interest rate in %
  lockedUntil?: number; // Timestamp
  category: 'festive' | 'monthly' | 'flex' | 'bulk';
  color: string;
  icon: string;
}