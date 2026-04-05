export type Emirate = 'Dubai' | 'Abu Dhabi' | 'Sharjah' | 'Ajman' | 'Ras Al Khaimah' | 'Fujairah' | 'Umm Al Quwain';

export type Category = 'Motors' | 'Property' | 'Jobs' | 'Electronics' | 'Home & Garden' | 'Classifieds' | 'Community';

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string;
  phoneNumber?: string;
  emirate?: Emirate;
  bio?: string;
  isVerified: boolean;
  createdAt: string;
}

export interface Listing {
  id: string;
  title: string;
  description: string;
  price: number;
  isNegotiable: boolean;
  category: Category;
  subcategory?: string;
  emirate: Emirate;
  area: string;
  images: string[];
  sellerId: string;
  sellerName: string;
  sellerPhoto?: string;
  status: 'active' | 'sold' | 'expired' | 'pending';
  views: number;
  createdAt: string;
  updatedAt: string;
  attributes?: Record<string, any>;
  coordinates?: {
    lat: number;
    lng: number;
  };
}

export interface PricingPlan {
  id: string;
  type: 'promotion' | 'subscription';
  name: string;
  price: number;
  durationDays: number;
  features: string[];
  category?: string;
  emirate?: string;
}

export interface ChatMessage {
  id: string;
  senderId: string;
  text: string;
  createdAt: string;
}

export interface ChatRoom {
  id: string;
  listingId: string;
  listingTitle: string;
  listingImage?: string;
  participants: string[];
  lastMessage?: string;
  lastMessageAt?: string;
  unreadCount: Record<string, number>;
}
