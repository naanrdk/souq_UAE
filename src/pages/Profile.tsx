import { useState, useEffect } from 'react';
import { useAuth } from '../lib/useAuth';
import { collection, query, where, orderBy, getDocs, doc, updateDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Listing, Emirate } from '../types';
import { EMIRATES } from '../constants';
import AdCard from '../components/AdCard';
import { useTranslation } from 'react-i18next';
import { User as UserIcon, Settings, LogOut, Package, Heart, MapPin, CheckCircle } from 'lucide-react';
import { cn } from '../lib/utils';

export default function Profile() {
  const { user, profile, logout } = useAuth();
  const { t } = useTranslation();
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'listings' | 'favorites'>('listings');
  const [isEditing, setIsEditing] = useState(false);
  const [editedEmirate, setEditedEmirate] = useState<Emirate | ''>(profile?.emirate || '');

  useEffect(() => {
    if (!user) return;

    const fetchUserListings = async () => {
      try {
        const q = query(
          collection(db, 'listings'),
          where('sellerId', '==', user.uid),
          orderBy('createdAt', 'desc')
        );
        const querySnapshot = await getDocs(q);
        const ads = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Listing));
        setListings(ads);
      } catch (error) {
        console.error("Error fetching user listings:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchUserListings();
  }, [user]);

  const handleUpdateProfile = async () => {
    if (!user || !editedEmirate) return;
    try {
      await updateDoc(doc(db, 'users', user.uid), {
        emirate: editedEmirate
      });
      setIsEditing(false);
    } catch (error) {
      console.error("Error updating profile:", error);
    }
  };

  if (!user) return <div className="container py-20 text-center">Please login to view your profile</div>;

  return (
    <div className="container py-8">
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Sidebar */}
        <aside className="lg:col-span-1 space-y-6">
          <div className="bg-white rounded-3xl border p-8 text-center shadow-sm">
            <div className="relative w-24 h-24 mx-auto mb-4">
              <div className="w-full h-full rounded-full bg-gray-100 overflow-hidden border-2 border-primary/10">
                {user.photoURL ? (
                  <img src={user.photoURL} alt={user.displayName || ''} className="w-full h-full object-cover" />
                ) : (
                  <UserIcon className="w-full h-full p-6 text-gray-400" />
                )}
              </div>
              {profile?.isVerified && (
                <div className="absolute bottom-0 right-0 bg-white rounded-full p-0.5">
                  <CheckCircle className="w-6 h-6 text-blue-500 fill-blue-500/10" />
                </div>
              )}
            </div>
            <h2 className="text-xl font-bold text-gray-900 mb-1">{user.displayName}</h2>
            <p className="text-sm text-gray-500 mb-6">{user.email}</p>
            
            <div className="space-y-2 text-left border-t pt-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <MapPin className="w-4 h-4" />
                  <span>{profile?.emirate || 'Set Location'}</span>
                </div>
                <button onClick={() => setIsEditing(!isEditing)} className="text-xs font-bold text-primary hover:underline">
                  {isEditing ? 'Cancel' : 'Edit'}
                </button>
              </div>
              
              {isEditing && (
                <div className="mt-4 space-y-2">
                  <select 
                    value={editedEmirate}
                    onChange={(e) => setEditedEmirate(e.target.value as Emirate)}
                    className="w-full px-3 py-2 text-sm border rounded-lg outline-none focus:ring-2 focus:ring-primary/20"
                  >
                    <option value="">Select Emirate</option>
                    {EMIRATES.map(e => <option key={e} value={e}>{e}</option>)}
                  </select>
                  <button 
                    onClick={handleUpdateProfile}
                    className="w-full bg-primary text-white py-2 rounded-lg text-sm font-bold"
                  >
                    Save Changes
                  </button>
                </div>
              )}
            </div>

            <button 
              onClick={logout}
              className="w-full mt-8 flex items-center justify-center gap-2 text-red-500 font-bold text-sm hover:bg-red-50 py-2 rounded-xl transition-colors"
            >
              <LogOut className="w-4 h-4" />
              {t('logout')}
            </button>
          </div>
        </aside>

        {/* Main Content */}
        <main className="lg:col-span-3 space-y-6">
          <div className="bg-white rounded-3xl border shadow-sm overflow-hidden">
            <div className="flex border-b">
              <button 
                onClick={() => setActiveTab('listings')}
                className={cn(
                  "flex-grow py-4 font-bold text-sm flex items-center justify-center gap-2 transition-colors",
                  activeTab === 'listings' ? "text-primary border-b-2 border-primary" : "text-gray-500 hover:bg-gray-50"
                )}
              >
                <Package className="w-4 h-4" />
                My Listings ({listings.length})
              </button>
              <button 
                onClick={() => setActiveTab('favorites')}
                className={cn(
                  "flex-grow py-4 font-bold text-sm flex items-center justify-center gap-2 transition-colors",
                  activeTab === 'favorites' ? "text-primary border-b-2 border-primary" : "text-gray-500 hover:bg-gray-50"
                )}
              >
                <Heart className="w-4 h-4" />
                Favorites
              </button>
            </div>

            <div className="p-8">
              {activeTab === 'listings' ? (
                loading ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {[...Array(4)].map((_, i) => <div key={i} className="h-64 bg-gray-100 rounded-xl animate-pulse" />)}
                  </div>
                ) : listings.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {listings.map(listing => <AdCard key={listing.id} listing={listing} />)}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <p className="text-gray-500 mb-4">You haven't posted any ads yet.</p>
                    <button className="bg-primary text-white px-6 py-2 rounded-xl font-bold">Post your first ad</button>
                  </div>
                )
              ) : (
                <div className="text-center py-12 text-gray-500">
                  Your favorite listings will appear here.
                </div>
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
