import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { doc, getDoc, updateDoc, increment, collection, addDoc, query, where, getDocs } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Listing, ChatRoom, PricingPlan } from '../types';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../lib/useAuth';
import { formatPrice, cn } from '../lib/utils';
import { MapPin, Clock, Eye, Share2, Heart, MessageSquare, Phone, User as UserIcon, ChevronLeft, ChevronRight, TrendingUp, X, Check } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

export default function ListingDetail() {
  const { id } = useParams<{ id: string }>();
  const { t } = useTranslation();
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const [listing, setListing] = useState<Listing | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeImage, setActiveImage] = useState(0);
  const [showPhone, setShowPhone] = useState(false);
  const [showPromotionModal, setShowPromotionModal] = useState(false);
  const [plans, setPlans] = useState<PricingPlan[]>([]);

  useEffect(() => {
    const fetchPlans = async () => {
      try {
        const q = query(collection(db, 'pricing_plans'), where('type', '==', 'promotion'));
        const querySnapshot = await getDocs(q);
        setPlans(querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as PricingPlan)));
      } catch (error) {
        console.error("Error fetching plans:", error);
      }
    };
    fetchPlans();
  }, []);

  useEffect(() => {
    const fetchListing = async () => {
      if (!id) return;
      try {
        const docRef = doc(db, 'listings', id);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          const data = { id: docSnap.id, ...docSnap.data() } as Listing;
          setListing(data);
          // Increment views
          await updateDoc(docRef, { views: increment(1) });
        }
      } catch (error) {
        console.error("Error fetching listing:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchListing();
  }, [id]);

  const handleStartChat = async () => {
    if (!user) {
      login();
      return;
    }
    if (!listing) return;

    try {
      // Check if chat already exists
      const chatsRef = collection(db, 'chats');
      const q = query(
        chatsRef,
        where('listingId', '==', listing.id),
        where('participants', 'array-contains', user.uid)
      );
      const querySnapshot = await getDocs(q);
      
      let chatId;
      if (!querySnapshot.empty) {
        chatId = querySnapshot.docs[0].id;
      } else {
        // Create new chat room
        const newChat: Partial<ChatRoom> = {
          listingId: listing.id,
          listingTitle: listing.title,
          listingImage: listing.images[0],
          participants: [user.uid, listing.sellerId],
          unreadCount: { [user.uid]: 0, [listing.sellerId]: 0 },
          lastMessageAt: new Date().toISOString()
        };
        const docRef = await addDoc(chatsRef, newChat);
        chatId = docRef.id;
      }
      navigate(`/inbox?chat=${chatId}`);
    } catch (error) {
      console.error("Error starting chat:", error);
    }
  };

  const handleWhatsApp = () => {
    if (!listing) return;
    const text = `Hi, I'm interested in your ad "${listing.title}" on Souq UAE. ${window.location.href}`;
    window.open(`https://wa.me/${listing.attributes?.phoneNumber || ''}?text=${encodeURIComponent(text)}`, '_blank');
  };

  if (loading) return <div className="container py-20 text-center">Loading...</div>;
  if (!listing) return <div className="container py-20 text-center text-red-500">Listing not found</div>;

  return (
    <div className="container py-8">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Images & Description */}
        <div className="lg:col-span-2 space-y-6">
          {/* Image Gallery */}
          <div className="bg-white rounded-3xl border overflow-hidden shadow-sm">
            <div className="relative aspect-[16/9] bg-gray-100">
              <img 
                src={listing.images[activeImage]} 
                alt={listing.title} 
                className="w-full h-full object-contain"
                referrerPolicy="no-referrer"
              />
              {listing.images.length > 1 && (
                <>
                  <button 
                    onClick={() => setActiveImage(prev => (prev > 0 ? prev - 1 : listing.images.length - 1))}
                    className="absolute left-4 top-1/2 -translate-y-1/2 p-2 bg-white/80 rounded-full hover:bg-white shadow-md"
                  >
                    <ChevronLeft className="w-6 h-6" />
                  </button>
                  <button 
                    onClick={() => setActiveImage(prev => (prev < listing.images.length - 1 ? prev + 1 : 0))}
                    className="absolute right-4 top-1/2 -translate-y-1/2 p-2 bg-white/80 rounded-full hover:bg-white shadow-md"
                  >
                    <ChevronRight className="w-6 h-6" />
                  </button>
                </>
              )}
            </div>
            {listing.images.length > 1 && (
              <div className="p-4 flex gap-2 overflow-x-auto border-t">
                {listing.images.map((img, i) => (
                  <button 
                    key={i} 
                    onClick={() => setActiveImage(i)}
                    className={cn(
                      "w-20 h-20 rounded-lg overflow-hidden border-2 shrink-0 transition-all",
                      activeImage === i ? "border-primary" : "border-transparent opacity-60"
                    )}
                  >
                    <img src={img} alt="" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Details */}
          <div className="bg-white rounded-3xl border p-8 shadow-sm space-y-6">
            <div className="flex items-center justify-between gap-4">
              <h1 className="text-2xl md:text-3xl font-bold text-gray-900">{listing.title}</h1>
              <div className="flex gap-2 shrink-0">
                <button className="p-2 hover:bg-gray-100 rounded-full"><Share2 className="w-5 h-5" /></button>
                <button className="p-2 hover:bg-gray-100 rounded-full"><Heart className="w-5 h-5" /></button>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-6 text-sm text-gray-500">
              <div className="flex items-center gap-1.5"><MapPin className="w-4 h-4" /> {listing.area}, {listing.emirate}</div>
              <div className="flex items-center gap-1.5"><Clock className="w-4 h-4" /> {formatDistanceToNow(new Date(listing.createdAt), { addSuffix: true })}</div>
              <div className="flex items-center gap-1.5"><Eye className="w-4 h-4" /> {listing.views} views</div>
            </div>

            <div className="border-t pt-6">
              <h2 className="text-xl font-bold mb-4">{t('description')}</h2>
              <p className="text-gray-700 whitespace-pre-wrap leading-relaxed">
                {listing.description}
              </p>
            </div>
          </div>
        </div>

        {/* Right Column: Price & Seller */}
        <div className="space-y-6">
          {/* Price Card */}
          <div className="bg-white rounded-3xl border p-8 shadow-sm">
            <div className="text-3xl font-extrabold text-primary mb-2">
              {formatPrice(listing.price)}
            </div>
            {listing.isNegotiable && (
              <span className="inline-block bg-green-50 text-green-700 text-xs font-bold px-2 py-1 rounded border border-green-100 uppercase tracking-wider mb-6">
                {t('negotiable')}
              </span>
            )}
            
            <div className="space-y-3">
              {user?.uid === listing.sellerId && (
                <button 
                  onClick={() => setShowPromotionModal(true)}
                  className="w-full bg-orange-500 text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-orange-600 transition-all shadow-md mb-4"
                >
                  <TrendingUp className="w-5 h-5" />
                  Promote Listing
                </button>
              )}
              <button 
                onClick={handleStartChat}
                className="w-full bg-primary text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-primary/90 transition-all shadow-md"
              >
                <MessageSquare className="w-5 h-5" />
                {t('chat')}
              </button>
              <button 
                onClick={handleWhatsApp}
                className="w-full bg-[#25D366] text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-2 hover:opacity-90 transition-all shadow-md"
              >
                <Phone className="w-5 h-5" />
                {t('whatsapp')}
              </button>
              <button 
                onClick={() => setShowPhone(!showPhone)}
                className="w-full border-2 border-primary text-primary py-4 rounded-2xl font-bold hover:bg-primary/5 transition-all"
              >
                {showPhone ? listing.attributes?.phoneNumber || 'No phone' : 'Show Phone Number'}
              </button>
            </div>
          </div>

          {/* Seller Card */}
          <div className="bg-white rounded-3xl border p-8 shadow-sm">
            <h3 className="font-bold text-gray-900 mb-6">Seller Information</h3>
            <div className="flex items-center gap-4 mb-6">
              <div className="w-16 h-16 rounded-full bg-gray-100 overflow-hidden border">
                {listing.sellerPhoto ? (
                  <img src={listing.sellerPhoto} alt={listing.sellerName} className="w-full h-full object-cover" />
                ) : (
                  <UserIcon className="w-full h-full p-3 text-gray-400" />
                )}
              </div>
              <div>
                <div className="font-bold text-lg">{listing.sellerName}</div>
                <div className="text-sm text-gray-500">Member since 2024</div>
              </div>
            </div>
            <button className="w-full text-sm font-bold text-primary hover:underline">
              View all listings by this seller
            </button>
          </div>
        </div>
      </div>

      {/* Promotion Modal */}
      {showPromotionModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-3xl w-full max-w-2xl overflow-hidden shadow-2xl animate-in fade-in zoom-in duration-300">
            <div className="p-6 border-b flex items-center justify-between">
              <h2 className="text-xl font-bold flex items-center gap-2">
                <TrendingUp className="w-6 h-6 text-orange-500" />
                Promote Your Listing
              </h2>
              <button onClick={() => setShowPromotionModal(false)} className="p-2 hover:bg-gray-100 rounded-full">
                <X className="w-6 h-6" />
              </button>
            </div>
            <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-4">
              {plans.map((plan) => (
                <div key={plan.id} className="border rounded-2xl p-6 flex flex-col hover:border-primary transition-all group">
                  <h3 className="font-bold text-lg mb-1">{plan.name}</h3>
                  <div className="text-2xl font-black text-primary mb-4">{formatPrice(plan.price)}</div>
                  <ul className="text-xs text-gray-500 space-y-2 mb-6 flex-grow">
                    {plan.features?.map((f, i) => <li key={i} className="flex items-start gap-1">
                      <Check className="w-3 h-3 text-green-500 shrink-0 mt-0.5" />
                      {f}
                    </li>)}
                  </ul>
                  <button 
                    onClick={() => navigate(`/checkout?plan=${plan.id}&listing=${listing.id}`)}
                    className="w-full bg-primary text-white py-2 rounded-xl text-sm font-bold hover:bg-primary/90 transition-all"
                  >
                    Select
                  </button>
                </div>
              ))}
            </div>
            <div className="p-6 bg-gray-50 text-xs text-gray-500 text-center">
              All prices are inclusive of 5% VAT. Terms and conditions apply.
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
