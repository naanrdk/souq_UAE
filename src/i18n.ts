import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

const resources = {
  en: {
    translation: {
      "app_name": "Souq UAE",
      "search_placeholder": "Search for anything...",
      "post_ad": "Post Ad",
      "login": "Login",
      "logout": "Logout",
      "categories": "Categories",
      "emirates": "Emirates",
      "price": "Price",
      "negotiable": "Negotiable",
      "location": "Location",
      "description": "Description",
      "contact_seller": "Contact Seller",
      "whatsapp": "WhatsApp",
      "chat": "Chat",
      "featured_ads": "Featured Ads",
      "recent_ads": "Recent Ads",
      "all_emirates": "All Emirates",
      "dubai": "Dubai",
      "abu_dhabi": "Abu Dhabi",
      "sharjah": "Sharjah",
      "ajman": "Ajman",
      "rak": "Ras Al Khaimah",
      "fujairah": "Fujairah",
      "uaq": "Umm Al Quwain",
      "motors": "Motors",
      "property": "Property",
      "jobs": "Jobs",
      "electronics": "Electronics",
      "home_garden": "Home & Garden",
      "classifieds": "Classifieds",
      "community": "Community"
    }
  },
  ar: {
    translation: {
      "app_name": "سوق الإمارات",
      "search_placeholder": "ابحث عن أي شيء...",
      "post_ad": "أضف إعلان",
      "login": "تسجيل الدخول",
      "logout": "تسجيل الخروج",
      "categories": "الفئات",
      "emirates": "الإمارات",
      "price": "السعر",
      "negotiable": "قابل للتفاوض",
      "location": "الموقع",
      "description": "الوصف",
      "contact_seller": "اتصل بالبائع",
      "whatsapp": "واتساب",
      "chat": "دردشة",
      "featured_ads": "إعلانات مميزة",
      "recent_ads": "إعلانات حديثة",
      "all_emirates": "كل الإمارات",
      "dubai": "دبي",
      "abu_dhabi": "أبو ظبي",
      "sharjah": "الشارقة",
      "ajman": "عجمان",
      "rak": "رأس الخيمة",
      "fujairah": "الفجيرة",
      "uaq": "أم القيوين",
      "motors": "سيارات",
      "property": "عقارات",
      "jobs": "وظائف",
      "electronics": "إلكترونيات",
      "home_garden": "المنزل والحديقة",
      "classifieds": "إعلانات مبوبة",
      "community": "المجتمع"
    }
  }
};

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources,
    fallbackLng: 'en',
    interpolation: {
      escapeValue: false
    }
  });

i18n.on('languageChanged', (lng) => {
  document.documentElement.dir = lng === 'ar' ? 'rtl' : 'ltr';
  document.documentElement.lang = lng;
});

export default i18n;
