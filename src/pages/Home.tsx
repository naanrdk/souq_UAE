import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { collection, query, where, orderBy, limit, getDocs } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Listing } from '../types';
import { EMIRATES, CATEGORIES, CATEGORY_ICONS } from '../constants';
import AdCard from '../components/AdCard';
import { Car, Home as HomeIcon, Briefcase, Smartphone, Lamp, Tag, Users, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';

const ICON_MAP: Record<string, any> = {
  Car, HomeIcon, Briefcase, Smartphone, Lamp, Tag, Users
};

export default function Home() {
  const { t } = useTranslation();
  const [recentAds, setRecentAds] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAds = async () => {
      try {
        const q = query(
          collection(db, 'listings'),
          where('status', '==', 'active'),
          orderBy('createdAt', 'desc'),
          limit(8)
        );
        const querySnapshot = await getDocs(q);
        const ads = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Listing));
        setRecentAds(ads);
      } catch (error) {
        console.error("Error fetching ads:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchAds();
  }, []);

  return (
    <div className="space-y-12 pb-12">
      {/* Hero Section */}
      <section className="relative h-[400px] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img 
            src="https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&q=80&w=2000" 
            alt="Dubai Skyline" 
            className="w-full h-full object-cover brightness-50"
            referrerPolicy="no-referrer"
          />
        </div>
        <div className="container relative z-10 text-center text-white">
          <h1 className="text-4xl md:text-6xl font-extrabold mb-6 tracking-tight">
            Buy, Sell, and Find Anything in UAE
          </h1>
          <p className="text-xl md:text-2xl text-gray-200 mb-8 max-w-2xl mx-auto">
            The UAE's most trusted classifieds platform for motors, property, jobs, and more.
          </p>
          <div className="max-w-3xl mx-auto bg-white p-2 rounded-2xl shadow-2xl flex flex-col md:flex-row gap-2">
            <input 
              type="text" 
              placeholder={t('search_placeholder')}
              className="flex-grow px-6 py-4 text-gray-900 outline-none text-lg"
            />
            <button className="bg-primary text-white px-8 py-4 rounded-xl font-bold text-lg hover:bg-primary/90 transition-colors">
              Search
            </button>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="container">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-2xl font-bold text-gray-900">{t('categories')}</h2>
          <Link to="/search" className="text-primary font-semibold flex items-center gap-1 hover:underline">
            View All <ChevronRight className="w-4 h-4" />
          </Link>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-4">
          {CATEGORIES.map((cat) => {
            const Icon = ICON_MAP[CATEGORY_ICONS[cat]] || Tag;
            return (
              <Link 
                key={cat}
                to={`/search?category=${cat}`}
                className="flex flex-col items-center justify-center p-6 bg-white rounded-2xl border hover:border-primary hover:shadow-md transition-all group"
              >
                <div className="w-12 h-12 bg-gray-50 rounded-full flex items-center justify-center mb-3 group-hover:bg-primary/10 transition-colors">
                  <Icon className="w-6 h-6 text-gray-600 group-hover:text-primary transition-colors" />
                </div>
                <span className="text-sm font-bold text-gray-700 group-hover:text-primary transition-colors text-center">
                  {t(cat.toLowerCase().replace(' & ', '_'))}
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Recent Ads */}
      <section className="container">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-2xl font-bold text-gray-900">{t('recent_ads')}</h2>
          <Link to="/search" className="text-primary font-semibold flex items-center gap-1 hover:underline">
            View All <ChevronRight className="w-4 h-4" />
          </Link>
        </div>
        
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="bg-white rounded-xl border h-80 animate-pulse" />
            ))}
          </div>
        ) : recentAds.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {recentAds.map((ad) => (
              <AdCard key={ad.id} listing={ad} />
            ))}
          </div>
        ) : (
          <div className="text-center py-20 bg-white rounded-3xl border border-dashed">
            <p className="text-gray-500">No ads found. Be the first to post!</p>
            <Link to="/post-ad" className="mt-4 inline-block text-primary font-bold hover:underline">
              {t('post_ad')}
            </Link>
          </div>
        )}
      </section>

      {/* Emirate Selector */}
      <section className="bg-primary/5 py-16">
        <div className="container">
          <h2 className="text-2xl font-bold text-gray-900 mb-8 text-center">{t('emirates')}</h2>
          <div className="flex flex-wrap justify-center gap-4">
            {EMIRATES.map((emirate) => (
              <Link 
                key={emirate}
                to={`/search?emirate=${emirate}`}
                className="px-6 py-3 bg-white rounded-full border font-semibold text-gray-700 hover:border-primary hover:text-primary transition-all shadow-sm"
              >
                {t(emirate.toLowerCase().replace(' ', '_'))}
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
