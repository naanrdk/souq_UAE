import { collection, addDoc, serverTimestamp, setDoc, doc } from 'firebase/firestore';
import { db } from './firebase';
import { Listing, PricingPlan } from '../types';

const PRICING_PLANS: Partial<PricingPlan>[] = [
  {
    id: 'bump-up',
    type: 'promotion',
    name: 'Bump Up',
    price: 25,
    durationDays: 7,
    features: ['Moves listing to top once']
  },
  {
    id: 'featured',
    type: 'promotion',
    name: 'Featured',
    price: 99,
    durationDays: 14,
    features: ['Highlighted in search', 'Priority placement']
  },
  {
    id: 'gold',
    type: 'promotion',
    name: 'Gold',
    price: 199,
    durationDays: 30,
    features: ['Gold badge', 'Top of category', 'Social media shoutout']
  }
];

const SAMPLE_ADS: Partial<Listing>[] = [
  {
    title: "Toyota Camry 2018 SE - Excellent Condition",
    description: "Well maintained Toyota Camry 2018 SE. Single owner, low mileage, full service history available. Perfect for daily commute.",
    price: 65000,
    isNegotiable: true,
    category: "Motors",
    emirate: "Dubai",
    area: "Dubai Marina",
    images: ["https://images.unsplash.com/photo-1621007947382-bb3c3994e3fb?auto=format&fit=crop&q=80&w=800"],
    status: "active",
    views: 120,
    attributes: { phoneNumber: "+971501234567" }
  },
  {
    title: "iPhone 15 Pro Max 256GB - Natural Titanium",
    description: "Brand new condition iPhone 15 Pro Max. Used for only 2 months. Comes with box and all original accessories. No scratches.",
    price: 4200,
    isNegotiable: false,
    category: "Electronics",
    emirate: "Abu Dhabi",
    area: "Al Reem Island",
    images: ["https://images.unsplash.com/photo-1696446701796-da61225697cc?auto=format&fit=crop&q=80&w=800"],
    status: "active",
    views: 450,
    attributes: { phoneNumber: "+971509876543" }
  },
  {
    title: "Luxury 2BR Apartment with Sea View",
    description: "Stunning 2 bedroom apartment in JBR. High floor, full sea view, modern furniture. Amenities include pool, gym, and beach access.",
    price: 180000,
    isNegotiable: true,
    category: "Property",
    emirate: "Dubai",
    area: "JBR",
    images: ["https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&q=80&w=800"],
    status: "active",
    views: 890,
    attributes: { phoneNumber: "+971501112223" }
  },
  {
    title: "Herman Miller Aeron Chair - Size B",
    description: "Classic Herman Miller Aeron office chair. Fully adjustable, lumbar support, excellent condition. Best for home office setup.",
    price: 2500,
    isNegotiable: false,
    category: "Home & Garden",
    emirate: "Sharjah",
    area: "Al Majaz",
    images: ["https://images.unsplash.com/photo-1580480055273-228ff5388ef8?auto=format&fit=crop&q=80&w=800"],
    status: "active",
    views: 75,
    attributes: { phoneNumber: "+971504445556" }
  }
];

export async function seedData(userId: string, userName: string) {
  try {
    for (const ad of SAMPLE_ADS) {
      await addDoc(collection(db, 'listings'), {
        ...ad,
        sellerId: userId,
        sellerName: userName,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
    }

    for (const plan of PRICING_PLANS) {
      await setDoc(doc(db, 'pricing_plans', plan.id!), {
        ...plan,
        createdAt: serverTimestamp()
      });
    }
    alert("Seed data added successfully!");
  } catch (error) {
    console.error("Error seeding data:", error);
    alert("Failed to seed data.");
  }
}
