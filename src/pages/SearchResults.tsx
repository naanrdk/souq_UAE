import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { collection, query, where, orderBy, getDocs } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Listing } from '../types';
import { EMIRATES, CATEGORIES } from '../constants';
import AdCard from '../components/AdCard';
import { useTranslation } from 'react-i18next';
import { Filter, SlidersHorizontal, X } from 'lucide-react';
import { cn } from '../lib/utils';

export default function SearchResults() {
  const { t } = useTranslation();
  const [searchParams, setSearchParams] = useSearchParams();
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [showFilters, setShowFilters] = useState(false);

  const category = searchParams.get('category');
  const emirate = searchParams.get('emirate');
  const qStr = searchParams.get('q');

  useEffect(() => {
    const fetchResults = async () => {
      setLoading(true);
      try {
        let q = query(collection(db, 'listings'), where('status', '==', 'active'));

        if (category) {
          q = query(q, where('category', '==', category));
        }
        if (emirate) {
          q = query(q, where('emirate', '==', emirate));
        }

        q = query(q, orderBy('createdAt', 'desc'));

        const querySnapshot = await getDocs(q);
        let results = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Listing));

        if (qStr) {
          const searchLower = qStr.toLowerCase();
          results = results.filter(item => 
            item.title.toLowerCase().includes(searchLower) || 
            item.description.toLowerCase().includes(searchLower)
          );
        }

        setListings(results);
      } catch (error) {
        console.error("Error searching:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchResults();
  }, [category, emirate, qStr]);

  const updateFilter = (key: string, value: string | null) => {
    const newParams = new URLSearchParams(searchParams);
    if (value) {
      newParams.set(key, value);
    } else {
      newParams.delete(key);
    }
    setSearchParams(newParams);
  };

  return (
    <div className="container py-8">
      <div className="flex flex-col lg:flex-row gap-8">
        {/* Sidebar Filters */}
        <aside className={cn(
          "lg:w-64 space-y-8 shrink-0 lg:block",
          showFilters ? "fixed inset-0 z-50 bg-white p-6 overflow-y-auto" : "hidden"
        )}>
          <div className="flex items-center justify-between lg:hidden mb-6">
            <h2 className="text-xl font-bold">Filters</h2>
            <button onClick={() => setShowFilters(false)}><X className="w-6 h-6" /></button>
          </div>

          <div>
            <h3 className="font-bold text-gray-900 mb-4">{t('categories')}</h3>
            <div className="space-y-2">
              <button 
                onClick={() => updateFilter('category', null)}
                className={cn("block w-full text-left px-3 py-2 rounded-lg text-sm transition-colors", !category ? "bg-primary/10 text-primary font-bold" : "hover:bg-gray-100")}
              >
                All Categories
              </button>
              {CATEGORIES.map(cat => (
                <button 
                  key={cat}
                  onClick={() => updateFilter('category', cat)}
                  className={cn("block w-full text-left px-3 py-2 rounded-lg text-sm transition-colors", category === cat ? "bg-primary/10 text-primary font-bold" : "hover:bg-gray-100")}
                >
                  {t(cat.toLowerCase().replace(' & ', '_'))}
                </button>
              ))}
            </div>
          </div>

          <div>
            <h3 className="font-bold text-gray-900 mb-4">{t('emirates')}</h3>
            <div className="space-y-2">
              <button 
                onClick={() => updateFilter('emirate', null)}
                className={cn("block w-full text-left px-3 py-2 rounded-lg text-sm transition-colors", !emirate ? "bg-primary/10 text-primary font-bold" : "hover:bg-gray-100")}
              >
                All Emirates
              </button>
              {EMIRATES.map(e => (
                <button 
                  key={e}
                  onClick={() => updateFilter('emirate', e)}
                  className={cn("block w-full text-left px-3 py-2 rounded-lg text-sm transition-colors", emirate === e ? "bg-primary/10 text-primary font-bold" : "hover:bg-gray-100")}
                >
                  {t(e.toLowerCase().replace(' ', '_'))}
                </button>
              ))}
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-grow space-y-6">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold text-gray-900">
              {listings.length} {listings.length === 1 ? 'Result' : 'Results'} 
              {category && ` in ${category}`}
              {emirate && ` in ${emirate}`}
            </h1>
            <button 
              onClick={() => setShowFilters(true)}
              className="lg:hidden flex items-center gap-2 px-4 py-2 border rounded-lg font-semibold hover:bg-gray-50"
            >
              <SlidersHorizontal className="w-5 h-5" />
              Filters
            </button>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="bg-white rounded-xl border h-80 animate-pulse" />
              ))}
            </div>
          ) : listings.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {listings.map(listing => (
                <AdCard key={listing.id} listing={listing} />
              ))}
            </div>
          ) : (
            <div className="text-center py-20 bg-white rounded-3xl border border-dashed">
              <p className="text-gray-500">No results found for your search.</p>
              <button onClick={() => setSearchParams({})} className="mt-4 text-primary font-bold hover:underline">
                Clear all filters
              </button>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
