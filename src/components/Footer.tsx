import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';

export default function Footer() {
  const { t } = useTranslation();
  
  return (
    <footer className="bg-white border-t py-12 mt-12">
      <div className="container grid grid-cols-1 md:grid-cols-4 gap-8">
        <div className="col-span-1 md:col-span-1">
          <Link to="/" className="text-2xl font-bold text-primary">
            {t('app_name')}
          </Link>
          <p className="mt-4 text-gray-500 text-sm leading-relaxed">
            The UAE's leading classifieds platform. Buy, sell, and find anything in Dubai, Abu Dhabi, and across the Emirates.
          </p>
        </div>
        
        <div>
          <h3 className="font-bold text-gray-900 mb-4">{t('categories')}</h3>
          <ul className="space-y-2 text-sm text-gray-600">
            <li><Link to="/search?category=Motors" className="hover:text-primary">{t('motors')}</Link></li>
            <li><Link to="/search?category=Property" className="hover:text-primary">{t('property')}</Link></li>
            <li><Link to="/search?category=Jobs" className="hover:text-primary">{t('jobs')}</Link></li>
            <li><Link to="/search?category=Electronics" className="hover:text-primary">{t('electronics')}</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="font-bold text-gray-900 mb-4">{t('emirates')}</h3>
          <ul className="space-y-2 text-sm text-gray-600">
            <li><Link to="/search?emirate=Dubai" className="hover:text-primary">{t('dubai')}</Link></li>
            <li><Link to="/search?emirate=Abu Dhabi" className="hover:text-primary">{t('abu_dhabi')}</Link></li>
            <li><Link to="/search?emirate=Sharjah" className="hover:text-primary">{t('sharjah')}</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="font-bold text-gray-900 mb-4">Support</h3>
          <ul className="space-y-2 text-sm text-gray-600">
            <li><Link to="/help" className="hover:text-primary">Help Center</Link></li>
            <li><Link to="/contact" className="hover:text-primary">Contact Us</Link></li>
            <li><Link to="/terms" className="hover:text-primary">Terms of Service</Link></li>
            <li><Link to="/privacy" className="hover:text-primary">Privacy Policy</Link></li>
          </ul>
        </div>
      </div>
      <div className="container mt-12 pt-8 border-t text-center text-sm text-gray-500">
        © {new Date().getFullYear()} {t('app_name')}. All rights reserved.
      </div>
    </footer>
  );
}
