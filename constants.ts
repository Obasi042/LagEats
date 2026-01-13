import { Chef, MenuItem, LiveSession, ItemType, Order } from './types';

export const MOCK_CHEFS: Chef[] = [
  {
    id: 'c1',
    name: 'Chef Tunde',
    specialty: 'Modern Nigerian',
    rating: 4.8,
    image: 'https://picsum.photos/100/100?random=1',
    isLive: true,
    bio: 'Passionate about elevating Nigerian street food to fine dining standards. I love experimenting with spicy flavors and traditional techniques.',
    location: 'Lekki Phase 1',
    followers: 12500,
  },
  {
    id: 'c2',
    name: 'Mama Nkechi',
    specialty: 'Traditional Soups',
    rating: 4.9,
    image: 'https://picsum.photos/100/100?random=2',
    isLive: true,
    bio: 'Cooking with love and tradition for over 30 years. My recipes have been passed down through generations. Taste the authentic flavors of the East.',
    location: 'Yaba',
    followers: 8900,
  },
  {
    id: 'c3',
    name: 'Bistro 99',
    specialty: 'Continental',
    rating: 4.5,
    image: 'https://picsum.photos/100/100?random=3',
    isLive: false,
    bio: 'Your go-to spot for quick, delicious corporate lunches and continental dishes. We prioritize speed without compromising quality.',
    location: 'Victoria Island',
    followers: 5400,
  },
];

export const MOCK_MENU: MenuItem[] = [
  {
    id: 'm1',
    name: 'Smoky Jollof Rice',
    description: 'Classic party jollof with fried plantain and spicy beef.',
    price: 3500,
    image: 'https://picsum.photos/400/300?random=10',
    chefId: 'c1',
    chefName: 'Chef Tunde',
    type: ItemType.MEAL,
    rating: 4.8,
    prepTime: '25 mins',
  },
  {
    id: 'm2',
    name: 'Egusi Soup & Pounded Yam',
    description: 'Rich melon seed soup with goat meat and fresh pounded yam.',
    price: 4500,
    image: 'https://picsum.photos/400/300?random=11',
    chefId: 'c2',
    chefName: 'Mama Nkechi',
    type: ItemType.MEAL,
    rating: 4.9,
    prepTime: '40 mins',
  },
  {
    id: 'm3',
    name: 'Fresh Tomatoes (Basket)',
    description: 'Farm fresh tomatoes delivered from Mile 12.',
    price: 12000,
    image: 'https://picsum.photos/400/300?random=12',
    chefId: 'store1',
    chefName: 'Lagos Groceries',
    type: ItemType.GROCERY,
    rating: 4.5,
    prepTime: 'Next Day',
  },
  {
    id: 'm4',
    name: 'Suya Platter',
    description: 'Spicy grilled beef skewers with yaji spice and onions.',
    price: 2500,
    image: 'https://picsum.photos/400/300?random=13',
    chefId: 'c1',
    chefName: 'Chef Tunde',
    type: ItemType.MEAL,
    rating: 4.7,
    prepTime: '20 mins',
  },
  {
    id: 'm5',
    name: 'Corporate Lunch Pack (Bulk)',
    description: 'Fried rice, chicken, and coleslaw for 10 people.',
    price: 30000,
    image: 'https://picsum.photos/400/300?random=14',
    chefId: 'c3',
    chefName: 'Bistro 99',
    type: ItemType.BULK,
    rating: 4.6,
    prepTime: '24 hours',
  },
  {
    id: 'm6',
    name: 'Owambe Party Pot',
    description: '50L Cooler of Jollof Rice. Feeds 60-70 guests.',
    price: 150000,
    image: 'https://picsum.photos/400/300?random=15',
    chefId: 'c2',
    chefName: 'Mama Nkechi',
    type: ItemType.BULK,
    rating: 5.0,
    prepTime: '48 hours',
  },
  {
    id: 's_run',
    name: 'Market Run Service',
    description: 'Personal shopper service for Mile 12 or Oyingbo market.',
    price: 5000,
    image: 'https://picsum.photos/400/300?random=16',
    chefId: 'service',
    chefName: 'LagosEats Logistics',
    type: ItemType.GROCERY,
    rating: 4.8,
    prepTime: 'Same Day',
  },
];

export const MOCK_SESSIONS: LiveSession[] = [
  {
    id: 's1',
    chefId: 'c1',
    title: 'Secrets of Perfect Jollof 🔥',
    viewers: 1240,
    featuredItemId: 'm1',
    thumbnail: 'https://images.unsplash.com/photo-1604329760661-e71dc83f8f1a?q=80&w=1000&auto=format&fit=crop',
  },
  {
    id: 's2',
    chefId: 'c2',
    title: 'Pounding Yam Live! 💪',
    viewers: 856,
    featuredItemId: 'm2',
    thumbnail: 'https://images.unsplash.com/photo-1512485800893-b08ec1ea59b1?q=80&w=1000&auto=format&fit=crop',
  },
  {
    id: 's3',
    chefId: 'c1',
    title: 'Grilling Suya Night 🍢',
    viewers: 2300,
    featuredItemId: 'm4',
    thumbnail: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?q=80&w=1000&auto=format&fit=crop',
  },
  {
    id: 's4',
    chefId: 'c2',
    title: 'Bulk Cooking for Wedding',
    viewers: 540,
    featuredItemId: 'm6',
    thumbnail: 'https://images.unsplash.com/photo-1547592180-85f173990554?q=80&w=1000&auto=format&fit=crop',
  }
];

export const MOCK_ORDERS: Order[] = [
  {
    id: 'ORD-8821',
    items: [
      { ...MOCK_MENU[0], quantity: 2 },
      { ...MOCK_MENU[3], quantity: 4 }
    ],
    total: 17000,
    status: 'delivered',
    timestamp: Date.now() - 172800000 // 2 days ago
  },
  {
    id: 'ORD-7723',
    items: [
      { ...MOCK_MENU[2], quantity: 1 }
    ],
    total: 12000,
    status: 'delivered',
    timestamp: Date.now() - 604800000 // 1 week ago
  },
  {
    id: 'ORD-5511',
    items: [
      { ...MOCK_MENU[1], quantity: 1 }
    ],
    total: 4500,
    status: 'cancelled',
    timestamp: Date.now() - 1209600000 // 2 weeks ago
  }
];