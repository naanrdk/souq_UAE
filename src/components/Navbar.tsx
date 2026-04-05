import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../lib/useAuth';
import { Search, PlusCircle, MessageSquare, User, LogIn, Globe, Database } from 'lucide-react';
import { cn } from '../lib/utils';
import { seedData } from '../lib/seed';

export default function Navbar() {
  const { t, i18n } = useTranslation();
  const { user, login } = useAuth();

  const toggleLanguage = () => {
    const newLang = i18n.language === 'en' ? 'ar' : 'en';
    i18n.changeLanguage(newLang);
  };

  const handleSeed = () => {
    if (user) {
      seedData(user.uid, user.displayName || 'Demo User');
    } else {
      alert("Please login first to seed data.");
    }
  };

  return (
    <nav className="bg-white border-b sticky top-0 z-50">
      <div className="container h-16 flex items-center justify-between gap-4">
        <Link to="/" className="text-2xl font-bold text-primary shrink-0">
          {t('app_name')}
        </Link>

        <div className="hidden md:flex flex-grow max-w-xl relative">
          <input
            type="text"
            placeholder={t('search_placeholder')}
            className="w-full pl-10 pr-4 py-2 bg-gray-100 border-none rounded-lg focus:ring-2 focus:ring-primary/20 outline-none"
          />
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
        </div>

        <div className="flex items-center gap-2 md:gap-4 shrink-0">
          <button
            onClick={toggleLanguage}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors flex items-center gap-1 text-sm font-medium"
          >
            <Globe className="w-5 h-5" />
            <span className="hidden sm:inline">{i18n.language === 'en' ? 'العربية' : 'English'}</span>
          </button>

          <button
            onClick={handleSeed}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors text-gray-400"
            title="Seed Sample Data"
          >
            <Database className="w-5 h-5" />
          </button>

          {user ? (
            <>
              <Link to="/inbox" className="p-2 hover:bg-gray-100 rounded-full transition-colors relative">
                <MessageSquare className="w-6 h-6 text-gray-600" />
                <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
              </Link>
              <Link to="/profile" className="p-2 hover:bg-gray-100 rounded-full transition-colors">
                <User className="w-6 h-6 text-gray-600" />
              </Link>
            </>
          ) : (
            <button
              onClick={login}
              className="flex items-center gap-2 px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <LogIn className="w-5 h-5" />
              <span className="hidden sm:inline">{t('login')}</span>
            </button>
          )}

          <Link
            to="/post-ad"
            className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg font-semibold hover:bg-primary/90 transition-colors shadow-sm"
          >
            <PlusCircle className="w-5 h-5" />
            <span className="hidden sm:inline">{t('post_ad')}</span>
          </Link>
        </div>
      </div>
    </nav>
  );
}
