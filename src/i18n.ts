import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

const resources = {
  BN: {
    translation: {
      "settings": "অ্যাপ সেটিংস",
      "profile": "ব্যক্তিগত প্রোফাইল",
      "name": "আপনার নাম",
      "businessName": "ব্যবসার নাম",
      "darkMode": "ডার্ক মোড",
      "darkModeDesc": "চোখের সুরক্ষার জন্য ড্রয়ারের আলো কমান",
      "premium": "প্রিমিয়াম মেম্বারশিপ",
      "premiumDesc": "ফিচারগুলি আনলক এবং বিজ্ঞাপন দূর করুন",
      "active": "সক্রিয় (VIP)",
      "logout": "লগআউট / সেশন শেষ করুন",
      "appName": "লেনদেন ডায়েরী",
      "hello": "হ্যালো,",
      "streak": "স্ট্রাক"
    }
  }
};

i18n
  .use(initReactI18next)
  .init({
    resources,
    lng: 'BN',
    interpolation: {
      escapeValue: false
    }
  });

export default i18n;
