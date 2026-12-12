import React, { useState, useEffect, useMemo } from 'react';
import { initializeApp } from 'firebase/app';
import { 
  getAuth, 
  signInAnonymously, 
  signInWithCustomToken, 
  onAuthStateChanged 
} from 'firebase/auth';
import { 
  getFirestore, 
  collection, 
  doc, 
  setDoc, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  onSnapshot, 
  getDocs 
} from 'firebase/firestore';
import { 
  Search, 
  ShoppingBag, 
  Phone, 
  Plus, 
  Minus, 
  Trash2, 
  CheckCircle2, 
  Clock, 
  ChefHat, 
  Settings, 
  Utensils, 
  X, 
  Edit3, 
  AlertCircle, 
  Send,
  Sparkles,
  RefreshCw,
  Image as ImageIcon,
  Check
} from 'lucide-react';

// ==========================================
// FIREBASE INITIALIZATION (MANDATORY PATTERN)
// ==========================================
const firebaseConfig = typeof __firebase_config !== 'undefined' 
  ? JSON.parse(__firebase_config) 
  : {
      apiKey: "demo-key",
      authDomain: "demo.firebaseapp.com",
      projectId: "demo-project",
      storageBucket: "demo.appspot.com",
      messagingSenderId: "123456",
      appId: "1:123456:web:abcdef"
    };

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const appId = typeof __app_id !== 'undefined' ? __app_id : 'bombay-sandwich-franky-app';

// ==========================================
// INITIAL MENU SEED DATA (FROM MENU IMAGES)
// ==========================================
const CATEGORIES = [
  { id: 'all', gu: 'બધું મેનુ', en: 'All Menu', icon: '🍽️' },
  { id: 'toast', gu: 'ટોસ્ટ', en: 'Toast', icon: '🥪' },
  { id: 'matka_grill', gu: 'સ્પે. મટકા ગ્રીલ સેન્ડવીચ', en: 'Matka Grill', icon: '🔥' },
  { id: 'kachi', gu: 'કાચી સેન્ડવીચ', en: 'Kachi Sandwich', icon: '🥬' },
  { id: 'franky', gu: 'ફ્રેન્કી', en: 'Franky', icon: '🌯' },
  { id: 'puff', gu: 'પફ', en: 'Puff', icon: '🥐' },
  { id: 'grill', gu: 'ગ્રીલ સેન્ડવીચ', en: 'Grill Sandwich', icon: '🧀' },
  { id: 'grill_amul', gu: 'ગ્રીલ રોન્ડવીચ (અમૂલ ચીઝ)', en: 'Grill Amul Cheese', icon: '⭐' },
  { id: 'pizza', gu: 'પીઝા', en: 'Pizza', icon: '🍕' },
  { id: 'wafer', gu: 'વેફર ચટણી', en: 'Wafer Chutney', icon: '🥔' },
  { id: 'cold_drinks', gu: 'કોલ્ડડ્રીંક્સ', en: 'Cold Drinks', icon: '🥤' }
];

const INITIAL_MENU_ITEMS = [
  // ટોસ્ટ (Toast)
  { id: 't1', category: 'toast', nameGu: 'મસાલા ટોસ્ટ', nameEn: 'Masala Toast', price: 50, available: true, isAmulIncluded: false },
  { id: 't2', category: 'toast', nameGu: 'ઓન્લી ચીઝ ટોસ્ટ', nameEn: 'Only Cheese Toast', price: 60, available: true, isAmulIncluded: false },
  { id: 't3', category: 'toast', nameGu: 'અમૂલ સ્લાઈસ ચીઝ ટોસ્ટ', nameEn: 'Amul Slice Cheese Toast', price: 80, available: true, isAmulIncluded: true },
  { id: 't4', category: 'toast', nameGu: 'બ્રેડ બટર ટોસ્ટ', nameEn: 'Bread Butter Toast', price: 50, available: true, isAmulIncluded: false },
  { id: 't5', category: 'toast', nameGu: 'આલુ ચીઝ ટોસ્ટ', nameEn: 'Aloo Cheese Toast', price: 70, available: true, isAmulIncluded: false },
  { id: 't6', category: 'toast', nameGu: 'વેજ ચીઝ ટોસ્ટ', nameEn: 'Veg Cheese Toast', price: 80, available: true, isAmulIncluded: false },
  { id: 't7', category: 'toast', nameGu: 'ઓપન ચીઝ ટોસ્ટ', nameEn: 'Open Cheese Toast', price: 80, available: true, isAmulIncluded: false },
  { id: 't8', category: 'toast', nameGu: 'માયોનીઝ ચીઝ ટોસ્ટ', nameEn: 'Mayonnaise Cheese Toast', price: 90, available: true, isAmulIncluded: false },
  { id: 't9', category: 'toast', nameGu: 'પનીર ચીઝ ટોસ્ટ', nameEn: 'Paneer Cheese Toast', price: 100, available: true, isAmulIncluded: false },
  { id: 't10', category: 'toast', nameGu: 'ઓપન ગોટાળો', nameEn: 'Open Gotalo', price: 90, available: true, isAmulIncluded: false },

  // સ્પે. મટકા ગ્રીલ સેન્ડવીચ (Matka Grill)
  { id: 'mg1', category: 'matka_grill', nameGu: 'મટકા ગ્રીલ સેન્ડવીચ', nameEn: 'Matka Grill Sandwich', price: 140, available: true, isAmulIncluded: false },
  { id: 'mg2', category: 'matka_grill', nameGu: 'કોર્ન મટકા ગ્રીલ સેન્ડવીચ', nameEn: 'Corn Matka Grill Sandwich', price: 150, available: true, isAmulIncluded: false },
  { id: 'mg3', category: 'matka_grill', nameGu: 'પનીર મટકા ગ્રીલ સેન્ડવીચ', nameEn: 'Paneer Matka Grill Sandwich', price: 160, available: true, isAmulIncluded: false },
  { id: 'mg4', category: 'matka_grill', nameGu: 'અમૂલ સ્લાઈસ મટકા ગ્રીલ સેન્ડવીચ', nameEn: 'Amul Slice Matka Grill Sandwich', price: 160, available: true, isAmulIncluded: true },
  { id: 'mg5', category: 'matka_grill', nameGu: 'સ્પે. મટકા સિંગ સેન્ડવીચ', nameEn: 'Special Matka Sing Sandwich', price: 170, available: true, isAmulIncluded: false },
  { id: 'mg6', category: 'matka_grill', nameGu: 'પીઝા મટકા સેન્ડવીચ', nameEn: 'Pizza Matka Sandwich', price: 190, available: true, isAmulIncluded: false },
  { id: 'mg7', category: 'matka_grill', nameGu: 'રીમઝીમ સેન્ડવીચ', nameEn: 'Rimzim Sandwich', price: 210, available: true, isAmulIncluded: false },

  // કોલ્ડડ્રીંક્સ (Cold Drinks)
  { id: 'cd1', category: 'cold_drinks', nameGu: 'થમ્સઅપ', nameEn: 'Thums Up', price: 20, available: true, noAddons: true },
  { id: 'cd2', category: 'cold_drinks', nameGu: 'સોસીયો', nameEn: 'Sosyo', price: 20, available: true, noAddons: true },
  { id: 'cd3', category: 'cold_drinks', nameGu: 'માઝા', nameEn: 'Maaza', price: 25, available: true, noAddons: true },
  { id: 'cd4', category: 'cold_drinks', nameGu: 'સ્પાઈટ', nameEn: 'Sprite', price: 20, available: true, noAddons: true },
  { id: 'cd5', category: 'cold_drinks', nameGu: 'છાસ', nameEn: 'Chaas (Buttermilk)', price: 20, available: true, noAddons: true },

  // પીઝા (Pizza)
  { id: 'pz1', category: 'pizza', nameGu: 'માર્ગેરીટા પીઝા', nameEn: 'Margherita Pizza', price: 100, available: true, isAmulIncluded: false },
  { id: 'pz2', category: 'pizza', nameGu: 'વેજ ચીઝ પીઝા', nameEn: 'Veg Cheese Pizza', price: 110, available: true, isAmulIncluded: false },
  { id: 'pz3', category: 'pizza', nameGu: 'ગાર્લિક બ્રેડ', nameEn: 'Garlic Bread', price: 90, available: true, isAmulIncluded: false },

  // વેફર ચટણી (Wafer Chutney)
  { id: 'wc1', category: 'wafer', nameGu: 'વેફર ચટણી', nameEn: 'Wafer Chutney', price: 50, available: true, isAmulIncluded: false },
  { id: 'wc2', category: 'wafer', nameGu: 'ચીઝ વેફર ચટણી', nameEn: 'Cheese Wafer Chutney', price: 60, available: true, isAmulIncluded: false },

  // કાચી સેન્ડવીચ (Kachi Sandwich)
  { id: 'ks1', category: 'kachi', nameGu: 'વેજ કાચી સેન્ડવીચ', nameEn: 'Veg Kachi Sandwich', price: 50, available: true, isAmulIncluded: false },
  { id: 'ks2', category: 'kachi', nameGu: 'વેજ ચીઝ સેન્ડવીચ', nameEn: 'Veg Cheese Sandwich', price: 60, available: true, isAmulIncluded: false },
  { id: 'ks3', category: 'kachi', nameGu: 'બોમ્બે ચીઝ સેન્ડવીચ', nameEn: 'Bombay Cheese Sandwich', price: 70, available: true, isAmulIncluded: false },
  { id: 'ks4', category: 'kachi', nameGu: 'વેજ માયોનીઝ સેન્ડવીચ', nameEn: 'Veg Mayonnaise Sandwich', price: 80, available: true, isAmulIncluded: false },
  { id: 'ks5', category: 'kachi', nameGu: 'બ્રેડ બટર ચટણી', nameEn: 'Bread Butter Chutney', price: 30, available: true, isAmulIncluded: false },
  { id: 'ks6', category: 'kachi', nameGu: 'બ્રેડ બટર', nameEn: 'Bread Butter', price: 30, available: true, isAmulIncluded: false },
  { id: 'ks7', category: 'kachi', nameGu: 'બ્રેડ બટર આલુ', nameEn: 'Bread Butter Aloo', price: 40, available: true, isAmulIncluded: false },
  { id: 'ks8', category: 'kachi', nameGu: 'બ્રેડ બટર ચીઝ આલુ', nameEn: 'Bread Butter Cheese Aloo', price: 60, available: true, isAmulIncluded: false },
  { id: 'ks9', category: 'kachi', nameGu: 'બ્રેડ બટર ચીઝ', nameEn: 'Bread Butter Cheese', price: 60, available: true, isAmulIncluded: false },
  { id: 'ks10', category: 'kachi', nameGu: 'બ્રેડ બટર જામ', nameEn: 'Bread Butter Jam', price: 50, available: true, isAmulIncluded: false },
  { id: 'ks11', category: 'kachi', nameGu: 'બ્રેડ બટર ચીઝ જામ', nameEn: 'Bread Butter Cheese Jam', price: 60, available: true, isAmulIncluded: false },
  { id: 'ks12', category: 'kachi', nameGu: 'બ્રેડ બટર ચોકલેટ', nameEn: 'Bread Butter Chocolate', price: 50, available: true, isAmulIncluded: false },
  { id: 'ks13', category: 'kachi', nameGu: 'બ્રેડ બટર ચીઝ ચોકલેટ', nameEn: 'Bread Butter Cheese Chocolate', price: 60, available: true, isAmulIncluded: false },
  { id: 'ks14', category: 'kachi', nameGu: 'અમૂલ સ્લાઈસ કાચી', nameEn: 'Amul Slice Kachi', price: 70, available: true, isAmulIncluded: true },
  { id: 'ks15', category: 'kachi', nameGu: 'મસાલા સીંગ સેન્ડવીચ', nameEn: 'Masala Sing Sandwich', price: 50, available: true, isAmulIncluded: false },
  { id: 'ks16', category: 'kachi', nameGu: 'મસાલા ચીઝ સીંગ સેન્ડવીચ', nameEn: 'Masala Cheese Sing Sandwich', price: 60, available: true, isAmulIncluded: false },

  // ફ્રેન્કી (Franky)
  { id: 'fr1', category: 'franky', nameGu: 'વેજ ફ્રેન્કી', nameEn: 'Veg Franky', price: 50, available: true, isAmulIncluded: false },
  { id: 'fr2', category: 'franky', nameGu: 'વેજ ચીઝ ફ્રેન્કી', nameEn: 'Veg Cheese Franky', price: 70, available: true, isAmulIncluded: false },
  { id: 'fr3', category: 'franky', nameGu: 'માયોનીઝ ફ્રેન્કી', nameEn: 'Mayonnaise Franky', price: 80, available: true, isAmulIncluded: false },
  { id: 'fr4', category: 'franky', nameGu: 'તંદુરી ચીઝ ફ્રેન્કી', nameEn: 'Tandoori Cheese Franky', price: 90, available: true, isAmulIncluded: false },
  { id: 'fr5', category: 'franky', nameGu: 'વેફર ચીઝ ફ્રેન્કી', nameEn: 'Wafer Cheese Franky', price: 80, available: true, isAmulIncluded: false },
  { id: 'fr6', category: 'franky', nameGu: 'પનીર ચીઝ ફ્રેન્કી', nameEn: 'Paneer Cheese Franky', price: 90, available: true, isAmulIncluded: false },
  { id: 'fr7', category: 'franky', nameGu: 'અમૂલ સ્લાઈસ ફ્રેન્કી', nameEn: 'Amul Slice Franky', price: 100, available: true, isAmulIncluded: true },

  // પફ (Puff)
  { id: 'pf1', category: 'puff', nameGu: 'ગ્રીલ પફ', nameEn: 'Grill Puff', price: 20, available: true, isAmulIncluded: false },
  { id: 'pf2', category: 'puff', nameGu: 'ચીઝ બટર પફ', nameEn: 'Cheese Butter Puff', price: 40, available: true, isAmulIncluded: false },
  { id: 'pf3', category: 'puff', nameGu: 'મસાલા પફ', nameEn: 'Masala Puff', price: 40, available: true, isAmulIncluded: false },
  { id: 'pf4', category: 'puff', nameGu: 'મસાલા ચીઝ પફ', nameEn: 'Masala Cheese Puff', price: 50, available: true, isAmulIncluded: false },
  { id: 'pf5', category: 'puff', nameGu: 'તંદુરી ચીઝ પફ', nameEn: 'Tandoori Cheese Puff', price: 60, available: true, isAmulIncluded: false },
  { id: 'pf6', category: 'puff', nameGu: 'અમૂલ સ્લાઈસ પફ', nameEn: 'Amul Slice Puff', price: 80, available: true, isAmulIncluded: true },
  { id: 'pf7', category: 'puff', nameGu: 'મસાલા સીંગ પફ', nameEn: 'Masala Sing Puff', price: 40, available: true, isAmulIncluded: false },
  { id: 'pf8', category: 'puff', nameGu: 'આલુ સેવ પફ', nameEn: 'Aloo Sev Puff', price: 50, available: true, isAmulIncluded: false },

  // ગ્રીલ સેન્ડવીચ (Grill Sandwich)
  { id: 'gr1', category: 'grill', nameGu: 'મીની ચીઝ ગ્રીલ સેન્ડવીચ', nameEn: 'Mini Cheese Grill Sandwich', price: 100, available: true, isAmulIncluded: false },
  { id: 'gr2', category: 'grill', nameGu: 'વેજ ચીઝ ગ્રીલ સેન્ડવીચ', nameEn: 'Veg Cheese Grill Sandwich', price: 120, available: true, isAmulIncluded: false },
  { id: 'gr3', category: 'grill', nameGu: 'જૈન ચીઝ ગ્રીલ સેન્ડવીચ', nameEn: 'Jain Cheese Grill Sandwich', price: 120, available: true, isAmulIncluded: false },
  { id: 'gr4', category: 'grill', nameGu: 'વેજ ચીઝ માયોનીઝ ગ્રીલ સેન્ડવીચ', nameEn: 'Veg Cheese Mayonnaise Grill Sandwich', price: 130, available: true, isAmulIncluded: false },
  { id: 'gr5', category: 'grill', nameGu: 'કોર્ન ગ્રીલ સેન્ડવીચ', nameEn: 'Corn Grill Sandwich', price: 140, available: true, isAmulIncluded: false },
  { id: 'gr6', category: 'grill', nameGu: 'તંદુરી પનીર ગ્રીલ સેન્ડવીચ', nameEn: 'Tandoori Paneer Grill Sandwich', price: 150, available: true, isAmulIncluded: false },

  // ગ્રીલ રોન્ડવીચ - અમૂલ ચીઝ (Grill Rondwich - Amul Cheese)
  { id: 'ga1', category: 'grill_amul', nameGu: 'મીની ચીઝ ગ્રીલ સેન્ડવીચ (અમૂલ)', nameEn: 'Mini Cheese Grill (Amul)', price: 110, available: true, isAmulIncluded: true },
  { id: 'ga2', category: 'grill_amul', nameGu: 'કોર્ન ગ્રીલ સેન્ડવીચ (અમૂલ)', nameEn: 'Corn Grill (Amul)', price: 150, available: true, isAmulIncluded: true },
  { id: 'ga3', category: 'grill_amul', nameGu: 'વેજ ચીઝ ગ્રીલ સેન્ડવીચ (અમૂલ)', nameEn: 'Veg Cheese Grill (Amul)', price: 140, available: true, isAmulIncluded: true },
  { id: 'ga4', category: 'grill_amul', nameGu: 'જૈન ચીઝ ગ્રીલ સેન્ડવીચ (અમૂલ)', nameEn: 'Jain Cheese Grill (Amul)', price: 140, available: true, isAmulIncluded: true },
  { id: 'ga5', category: 'grill_amul', nameGu: 'વેજ ચીઝ માયોનીઝ ગ્રીલ સેન્ડવીચ (અમૂલ)', nameEn: 'Veg Cheese Mayo Grill (Amul)', price: 140, available: true, isAmulIncluded: true },
  { id: 'ga6', category: 'grill_amul', nameGu: 'અમૂલ સ્લાઈસ ગ્રીલ સેન્ડવીચ (અમૂલ)', nameEn: 'Amul Slice Grill (Amul)', price: 160, available: true, isAmulIncluded: true },
  { id: 'ga7', category: 'grill_amul', nameGu: 'તંદુરી પનીર ગ્રીલ સેન્ડવીચ (અમૂલ)', nameEn: 'Tandoori Paneer Grill (Amul)', price: 160, available: true, isAmulIncluded: true }
];

// ==========================================
// CUSTOM VECTOR GRAPHICS FOR FOOD CATEGORIES
// ==========================================
const FoodIllustration = ({ category, imageUrl, name }) => {
  if (imageUrl && imageUrl.trim() !== '') {
    return (
      <img 
        src={imageUrl} 
        alt={name} 
        className="w-16 h-16 rounded-xl object-cover border border-orange-500/30 shadow-md flex-shrink-0"
        onError={(e) => { e.target.style.display = 'none'; }}
      />
    );
  }

  const getVisuals = () => {
    switch (category) {
      case 'matka_grill':
        return { bg: 'from-orange-600/30 to-red-600/20', icon: '🔥', badge: 'SPECIAL' };
      case 'franky':
        return { bg: 'from-amber-600/30 to-orange-600/20', icon: '🌯', badge: 'ROLL' };
      case 'pizza':
        return { bg: 'from-red-600/30 to-orange-500/20', icon: '🍕', badge: 'HOT' };
      case 'puff':
        return { bg: 'from-yellow-600/30 to-amber-600/20', icon: '🥐', badge: 'CRISPY' };
      case 'cold_drinks':
        return { bg: 'from-cyan-600/30 to-blue-600/20', icon: '🥤', badge: 'CHILLED' };
      case 'grill_amul':
        return { bg: 'from-yellow-500/30 to-orange-500/20', icon: '🧀', badge: 'AMUL' };
      case 'wafer':
        return { bg: 'from-amber-500/30 to-yellow-600/20', icon: '🥔', badge: 'CRUNCH' };
      default:
        return { bg: 'from-orange-500/25 to-amber-600/15', icon: '🥪', badge: 'FRESH' };
    }
  };

  const visual = getVisuals();

  return (
    <div className={`w-16 h-16 rounded-xl bg-gradient-to-br ${visual.bg} border border-orange-500/30 flex flex-col items-center justify-center flex-shrink-0 shadow-inner relative overflow-hidden`}>
      <span className="text-2xl drop-shadow">{visual.icon}</span>
      <span className="text-[9px] font-bold tracking-wider text-orange-300/90 mt-0.5 uppercase">
        {visual.badge}
      </span>
    </div>
  );
};

// ==========================================
// MAIN APPLICATION COMPONENT
// ==========================================
export default function App() {
  // Auth & Real-Time Connection State
  const [user, setUser] = useState(null);
  const [isSyncing, setIsSyncing] = useState(true);
  const [syncError, setSyncError] = useState(null);

  // Navigation Tabs: 'menu' | 'orders' | 'admin'
  const [activeTab, setActiveTab] = useState('menu');

  // Menu & Orders Data (Real-Time Synced)
  const [menuItems, setMenuItems] = useState(INITIAL_MENU_ITEMS);
  const [orders, setOrders] = useState([]);

  // Customer Menu Filters
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Cart & Drawer State
  const [cart, setCart] = useState([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [tableOrParcel, setTableOrParcel] = useState('Table 1');
  const [orderNote, setOrderNote] = useState('');
  const [isSubmittingOrder, setIsSubmittingOrder] = useState(false);

  // Toast Notification State
  const [toastMessage, setToastMessage] = useState(null);

  // Admin Modal / Form State
  const [editingItem, setEditingItem] = useState(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newItemForm, setNewItemForm] = useState({
    nameGu: '',
    nameEn: '',
    category: 'toast',
    price: '',
    imageUrl: '',
    isAmulIncluded: false,
    available: true
  });

  const showToast = (msg, type = 'success') => {
    setToastMessage({ text: msg, type });
    setTimeout(() => setToastMessage(null), 3500);
  };

  // 1. Firebase Authentication (RULE 3: Auth before queries)
  useEffect(() => {
    const initAuth = async () => {
      try {
        if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) {
          await signInWithCustomToken(auth, __initial_auth_token);
        } else {
          await signInAnonymously(auth);
        }
      } catch (err) {
        console.error('Auth error:', err);
        setSyncError('Offline Mode (Local Preview)');
        setIsSyncing(false);
      }
    };
    initAuth();
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });
    return () => unsubscribe();
  }, []);

  // 2. Real-Time Firestore Listeners for Menu & Orders (RULE 1 & RULE 2)
  useEffect(() => {
    if (!user) return;

    const menuColRef = collection(db, 'artifacts', appId, 'public', 'data', 'menu_items');
    const ordersColRef = collection(db, 'artifacts', appId, 'public', 'data', 'live_orders');

    // Seed initial menu if collection is empty
    const seedMenuIfEmpty = async () => {
      try {
        const snapshot = await getDocs(menuColRef);
        if (snapshot.empty) {
          for (const item of INITIAL_MENU_ITEMS) {
            await setDoc(doc(menuColRef, item.id), item);
          }
        }
      } catch (err) {
        console.error('Seed check failed:', err);
      }
    };
    seedMenuIfEmpty();

    // Listen to Menu Items in Real-Time
    const unsubMenu = onSnapshot(
      menuColRef,
      (snapshot) => {
        if (!snapshot.empty) {
          const items = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
          // Keep original ordering where possible
          const orderMap = new Map(INITIAL_MENU_ITEMS.map((item, idx) => [item.id, idx]));
          items.sort((a, b) => {
            const idxA = orderMap.has(a.id) ? orderMap.get(a.id) : 999;
            const idxB = orderMap.has(b.id) ? orderMap.get(b.id) : 999;
            return idxA - idxB;
          });
          setMenuItems(items);
        }
        setIsSyncing(false);
        setSyncError(null);
      },
      (error) => {
        console.error('Menu snapshot error:', error);
        setSyncError('Real-time sync paused');
        setIsSyncing(false);
      }
    );

    // Listen to Live Orders in Real-Time
    const unsubOrders = onSnapshot(
      ordersColRef,
      (snapshot) => {
        const fetchedOrders = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
        // Sort newest first in memory (RULE 2)
        fetchedOrders.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
        setOrders(fetchedOrders);
      },
      (error) => {
        console.error('Orders snapshot error:', error);
      }
    );

    return () => {
      unsubMenu();
      unsubOrders();
    };
  }, [user]);

  // Filtered Menu Items
  const filteredMenu = useMemo(() => {
    return menuItems.filter((item) => {
      const matchesCat = selectedCategory === 'all' || item.category === selectedCategory;
      const q = searchQuery.trim().toLowerCase();
      const matchesQuery =
        !q ||
        item.nameGu.toLowerCase().includes(q) ||
        (item.nameEn && item.nameEn.toLowerCase().includes(q));
      return matchesCat && matchesQuery;
    });
  }, [menuItems, selectedCategory, searchQuery]);

  // Cart Calculations
  const cartTotalCount = useMemo(
    () => cart.reduce((sum, entry) => sum + entry.qty, 0),
    [cart]
  );

  const cartTotalPrice = useMemo(() => {
    return cart.reduce((sum, entry) => {
      const addonCost = (entry.amulButter ? 20 : 0) + (entry.amulCheese ? 20 : 0);
      return sum + (entry.price + addonCost) * entry.qty;
    }, 0);
  }, [cart]);

  // Cart Actions
  const addToCart = (item) => {
    if (!item.available) return;
    setCart((prev) => {
      // Find matching item with same default add-ons (both false)
      const existingIndex = prev.findIndex(
        (c) => c.itemId === item.id && !c.amulButter && !c.amulCheese
      );
      if (existingIndex > -1) {
        const updated = [...prev];
        updated[existingIndex].qty += 1;
        return updated;
      }
      return [
        ...prev,
        {
          cartKey: `${item.id}_${Date.now()}`,
          itemId: item.id,
          nameGu: item.nameGu,
          nameEn: item.nameEn,
          price: Number(item.price),
          qty: 1,
          amulButter: false,
          amulCheese: false,
          noAddons: item.noAddons || false,
          isAmulIncluded: item.isAmulIncluded || false
        }
      ];
    });
    showToast(`${item.nameGu} કાર્ટમાં ઉમેરાયું!`);
  };

  const updateCartQty = (cartKey, delta) => {
    setCart((prev) =>
      prev
        .map((entry) =>
          entry.cartKey === cartKey ? { ...entry, qty: entry.qty + delta } : entry
        )
        .filter((entry) => entry.qty > 0)
    );
  };

  const toggleCartAddon = (cartKey, addonType) => {
    setCart((prev) =>
      prev.map((entry) =>
        entry.cartKey === cartKey
          ? { ...entry, [addonType]: !entry[addonType] }
          : entry
      )
    );
  };

  // Place Real-Time Order to Firebase
  const handlePlaceLiveOrder = async () => {
    if (cart.length === 0) return;
    setIsSubmittingOrder(true);

    const orderPayload = {
      orderNumber: `BSF-${Math.floor(1000 + Math.random() * 9000)}`,
      customerName: customerName.trim() || 'ગ્રાહક (Guest)',
      customerPhone: customerPhone.trim() || '',
      tableOrParcel: tableOrParcel,
      note: orderNote.trim(),
      items: cart.map((c) => ({
        nameGu: c.nameGu,
        nameEn: c.nameEn,
        qty: c.qty,
        basePrice: c.price,
        amulButter: c.amulButter,
        amulCheese: c.amulCheese,
        unitTotal: c.price + (c.amulButter ? 20 : 0) + (c.amulCheese ? 20 : 0)
      })),
      totalAmount: cartTotalPrice,
      status: 'pending', // pending -> preparing -> ready -> completed
      createdAt: Date.now(),
      timeFormatted: new Date().toLocaleTimeString('en-IN', {
        hour: '2-digit',
        minute: '2-digit'
      })
    };

    try {
      if (user) {
        const ordersColRef = collection(db, 'artifacts', appId, 'public', 'data', 'live_orders');
        await addDoc(ordersColRef, orderPayload);
      } else {
        setOrders((prev) => [{ id: `local_${Date.now()}`, ...orderPayload }, ...prev]);
      }
      setCart([]);
      setOrderNote('');
      setIsCartOpen(false);
      setActiveTab('orders');
      showToast(`ઓર્ડર #${orderPayload.orderNumber} કિચનમાં લાઇવ મોકલાઈ ગયો છે!`);
    } catch (err) {
      console.error('Order submit error:', err);
      showToast('ઓર્ડર મોકલવામાં ભૂલ આવી, ફરી પ્રયાસ કરો.', 'error');
    } finally {
      setIsSubmittingOrder(false);
    }
  };

  // Send Direct WhatsApp Order to 9427610930
  const handleWhatsAppOrder = () => {
    if (cart.length === 0) return;
    const lines = [
      `*|| શ્રી ગણેશાય નમઃ ||*`,
      `*Bombay Sandwich & Franky*`,
      `--------------------------`,
      `*નામ:* ${customerName.trim() || 'Customer'}`,
      `*પ્રકાર/ટેબલ:* ${tableOrParcel}`,
      customerPhone ? `*ફોન:* ${customerPhone}` : '',
      `--------------------------`,
      `*ઓર્ડર વિગત:*`
    ].filter(Boolean);

    cart.forEach((c, idx) => {
      const extras = [];
      if (c.amulButter) extras.push('Amul Butter (+₹20)');
      if (c.amulCheese) extras.push('Amul Cheese (+₹20)');
      const unitPrice = c.price + (c.amulButter ? 20 : 0) + (c.amulCheese ? 20 : 0);
      lines.push(
        `${idx + 1}. *${c.nameGu}* x ${c.qty} = ₹${unitPrice * c.qty}${
          extras.length ? ` [${extras.join(', ')}]` : ''
        }`
      );
    });

    lines.push(`--------------------------`);
    lines.push(`*કુલ બિલ: ₹${cartTotalPrice}*`);
    if (orderNote.trim()) {
      lines.push(`*ખાસ સૂચના:* ${orderNote.trim()}`);
    }

    const encodedText = encodeURIComponent(lines.join('\n'));
    window.open(`https://wa.me/919427610930?text=${encodedText}`, '_blank');
  };

  // Admin: Update Order Status in Real-Time
  const updateOrderStatus = async (orderId, newStatus) => {
    try {
      if (user && !orderId.startsWith('local_')) {
        const orderDocRef = doc(db, 'artifacts', appId, 'public', 'data', 'live_orders', orderId);
        await updateDoc(orderDocRef, { status: newStatus });
      } else {
        setOrders((prev) =>
          prev.map((o) => (o.id === orderId ? { ...o, status: newStatus } : o))
        );
      }
      showToast('ઓર્ડર સ્ટેટસ અપડેટ થયું!');
    } catch (err) {
      console.error('Status update error:', err);
      showToast('અપડેટ નિષ્ફળ રહ્યું.', 'error');
    }
  };

  // Admin: Toggle Availability (Sold Out) in Real-Time
  const toggleItemAvailability = async (item) => {
    const updatedAvail = !item.available;
    try {
      if (user) {
        const itemDocRef = doc(db, 'artifacts', appId, 'public', 'data', 'menu_items', item.id);
        await updateDoc(itemDocRef, { available: updatedAvail });
      } else {
        setMenuItems((prev) =>
          prev.map((m) => (m.id === item.id ? { ...m, available: updatedAvail } : m))
        );
      }
      showToast(
        `${item.nameGu}: ${updatedAvail ? 'ઉપલબ્ધ (In Stock)' : 'સ્ટોક પૂરો (Sold Out)'}`
      );
    } catch (err) {
      console.error('Toggle availability error:', err);
    }
  };

  // Admin: Save Edited Item
  const handleSaveEditedItem = async (e) => {
    e.preventDefault();
    if (!editingItem) return;
    const cleanData = {
      nameGu: editingItem.nameGu.trim(),
      nameEn: editingItem.nameEn.trim(),
      category: editingItem.category,
      price: Number(editingItem.price) || 0,
      imageUrl: editingItem.imageUrl || '',
      isAmulIncluded: Boolean(editingItem.isAmulIncluded),
      available: Boolean(editingItem.available)
    };

    try {
      if (user) {
        const itemDocRef = doc(db, 'artifacts', appId, 'public', 'data', 'menu_items', editingItem.id);
        await updateDoc(itemDocRef, cleanData);
      } else {
        setMenuItems((prev) =>
          prev.map((m) => (m.id === editingItem.id ? { ...m, ...cleanData } : m))
        );
      }
      setEditingItem(null);
      showToast('મેનુ આઇટમ રિયલ-ટાઇમ અપડેટ થઈ ગઈ!');
    } catch (err) {
      console.error('Edit save error:', err);
      showToast('સેવ કરવામાં ભૂલ આવી.', 'error');
    }
  };

  // Admin: Add New Menu Item
  const handleAddNewItem = async (e) => {
    e.preventDefault();
    if (!newItemForm.nameGu.trim() || !newItemForm.price) return;

    const newId = `custom_${Date.now()}`;
    const itemObj = {
      id: newId,
      nameGu: newItemForm.nameGu.trim(),
      nameEn: newItemForm.nameEn.trim() || newItemForm.nameGu.trim(),
      category: newItemForm.category,
      price: Number(newItemForm.price),
      imageUrl: newItemForm.imageUrl.trim(),
      isAmulIncluded: newItemForm.isAmulIncluded,
      available: true
    };

    try {
      if (user) {
        const itemDocRef = doc(db, 'artifacts', appId, 'public', 'data', 'menu_items', newId);
        await setDoc(itemDocRef, itemObj);
      } else {
        setMenuItems((prev) => [itemObj, ...prev]);
      }
      setNewItemForm({
        nameGu: '',
        nameEn: '',
        category: 'toast',
        price: '',
        imageUrl: '',
        isAmulIncluded: false,
        available: true
      });
      setIsAddModalOpen(false);
      showToast(`${itemObj.nameGu} મેનુમાં ઉમેરાઈ ગયું!`);
    } catch (err) {
      console.error('Add item error:', err);
      showToast('નવી આઇટમ ઉમેરવામાં ભૂલ આવી.', 'error');
    }
  };

  // Admin: Delete Menu Item
  const handleDeleteMenuItem = async (item) => {
    try {
      if (user) {
        const itemDocRef = doc(db, 'artifacts', appId, 'public', 'data', 'menu_items', item.id);
        await deleteDoc(itemDocRef);
      } else {
        setMenuItems((prev) => prev.filter((m) => m.id !== item.id));
      }
      showToast(`${item.nameGu} મેનુમાંથી દૂર કરાયું.`);
    } catch (err) {
      console.error('Delete error:', err);
    }
  };

  const pendingOrdersCount = orders.filter(
    (o) => o.status === 'pending' || o.status === 'preparing'
  ).length;

  return (
    <div className="min-h-screen bg-[#121212] text-[#FFF8F0] font-sans selection:bg-[#FF6B00] selection:text-white pb-24">
      {/* ==========================================
          FLOATING TOAST NOTIFICATION
      ========================================== */}
      {toastMessage && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 animate-bounce">
          <div
            className={`px-5 py-3 rounded-full shadow-2xl border flex items-center gap-2.5 text-sm font-semibold ${
              toastMessage.type === 'error'
                ? 'bg-red-950/95 border-red-500 text-red-100'
                : 'bg-[#1E1E1E]/95 border-[#FF6B00] text-[#FFF8F0]'
            }`}
          >
            <CheckCircle2 className="w-4 h-4 text-[#FF6B00] flex-shrink-0" />
            <span>{toastMessage.text}</span>
          </div>
        </div>
      )}

      {/* ==========================================
          BRAND HEADER & REAL-TIME STATUS BAR
      ========================================== */}
      <header className="bg-gradient-to-b from-[#1C140D] via-[#171717] to-[#121212] border-b border-orange-500/20 pt-3 pb-4 px-4">
        <div className="max-w-6xl mx-auto">
          {/* Top Auspicious Line & Real-Time Live Indicator */}
          <div className="flex items-center justify-between text-xs mb-2">
            <div className="flex items-center gap-1.5">
              <span
                className={`w-2 h-2 rounded-full ${
                  isSyncing
                    ? 'bg-yellow-400 animate-ping'
                    : syncError
                    ? 'bg-amber-500'
                    : 'bg-emerald-400 animate-pulse'
                }`}
              />
              <span className="text-neutral-400 font-medium">
                {isSyncing
                  ? 'કનેક્ટ થઈ રહ્યું છે...'
                  : syncError
                  ? syncError
                  : 'Real-Time API Live'}
              </span>
            </div>

            <span className="text-[#FF6B00] font-bold tracking-wide">
              || શ્રી ગણેશાય નમઃ ||
            </span>

            <a
              href="tel:9427610930"
              className="flex items-center gap-1 text-orange-300 hover:text-[#FF6B00] transition font-medium"
            >
              <Phone className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">94276 10930</span>
            </a>
          </div>

          {/* Main Logo & Title Card */}
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 py-2">
            <div className="flex items-center gap-3.5">
              <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-gradient-to-tr from-[#FF6B00] to-amber-500 p-0.5 shadow-lg shadow-orange-600/25 flex-shrink-0">
                <div className="w-full h-full rounded-full bg-[#181818] flex items-center justify-center text-3xl">
                  🥪
                </div>
              </div>
              <div>
                <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-[#FF6B00] via-orange-400 to-amber-300">
                  Bombay Sandwich &amp; Franky
                </h1>
                <p className="text-base sm:text-lg font-bold text-[#FFF8F0]/90">
                  (બોમ્બે સેન્ડવીચ &amp; ફ્રેન્કી)
                </p>
              </div>
            </div>

            {/* Contact Pills */}
            <div className="flex flex-wrap items-center gap-2">
              <a
                href="tel:9427610930"
                className="inline-flex items-center gap-2 bg-[#FF6B00] hover:bg-orange-500 text-white font-bold text-xs sm:text-sm px-3.5 py-2 rounded-full shadow-md shadow-orange-600/20 transition"
              >
                <Phone className="w-3.5 h-3.5" />
                <span>94276 10930</span>
              </a>
              <a
                href="tel:9726696436"
                className="inline-flex items-center gap-2 bg-[#222222] hover:bg-[#2C2C2C] border border-orange-500/40 text-orange-200 font-bold text-xs sm:text-sm px-3.5 py-2 rounded-full transition"
              >
                <Phone className="w-3.5 h-3.5 text-[#FF6B00]" />
                <span>97266 96436</span>
              </a>
            </div>
          </div>

          {/* Gujarati Notice Banner (Exact Text from Menu Card) */}
          <div className="mt-3 bg-gradient-to-r from-[#FF6B00]/20 via-orange-600/15 to-[#FF6B00]/20 border border-[#FF6B00]/50 rounded-2xl p-3 sm:px-4 flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-[#FF6B00] flex-shrink-0 mt-0.5" />
            <p className="text-xs sm:text-sm leading-relaxed text-[#FFF8F0]/95 font-medium">
              <span className="font-bold text-[#FF6B00]">નોંધ: </span>
              અહીંયા ફેટ સ્પ્રેડ બટર વાપરવામાં આવે છે. જો તમારે અમૂલ ચીઝ અને અમૂલ બટરમાં કોઈ વસ્તુ જોઈતી હોય તો તમારે અગાઉથી જાણ કરવાની રહેશે, જેનો ચાર્જ{' '}
              <span className="text-amber-300 font-bold">અમૂલ બટર ના ૨૦ રૂપિયા</span> અને{' '}
              <span className="text-amber-300 font-bold">અમૂલ ચીઝના ૨૦ રૂપિયા</span>{' '}
              અલગથી આપવાનો રહેશે. પાછળથી કોઈએ તકરાર કરવી નહીં. સહકાર બદલ આભાર.
            </p>
          </div>
        </div>
      </header>

      {/* ==========================================
          STICKY NAVIGATION TABS (MENU / LIVE ORDERS / OWNER ADMIN)
      ========================================== */}
      <nav className="sticky top-0 z-30 bg-[#121212]/95 backdrop-blur-md border-b border-neutral-800 px-4 py-2.5">
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto no-scrollbar">
            <button
              onClick={() => setActiveTab('menu')}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold transition whitespace-nowrap ${
                activeTab === 'menu'
                  ? 'bg-[#FF6B00] text-white shadow-lg shadow-orange-600/25'
                  : 'bg-[#1D1D1D] text-neutral-300 hover:bg-[#272727]'
              }`}
            >
              <Utensils className="w-4 h-4" />
              <span>મેનુ (Menu)</span>
            </button>

            <button
              onClick={() => setActiveTab('orders')}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold transition whitespace-nowrap relative ${
                activeTab === 'orders'
                  ? 'bg-[#FF6B00] text-white shadow-lg shadow-orange-600/25'
                  : 'bg-[#1D1D1D] text-neutral-300 hover:bg-[#272727]'
              }`}
            >
              <ChefHat className="w-4 h-4" />
              <span>લાઇવ ઓર્ડર ({orders.length})</span>
              {pendingOrdersCount > 0 && (
                <span className="ml-1 px-1.5 py-0.5 text-[10px] font-extrabold rounded-full bg-emerald-500 text-black animate-pulse">
                  {pendingOrdersCount}
                </span>
              )}
            </button>

            <button
              onClick={() => setActiveTab('admin')}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold transition whitespace-nowrap ${
                activeTab === 'admin'
                  ? 'bg-[#FF6B00] text-white shadow-lg shadow-orange-600/25'
                  : 'bg-[#1D1D1D] text-neutral-300 hover:bg-[#272727]'
              }`}
            >
              <Settings className="w-4 h-4" />
              <span>ઓનર એડમિન</span>
            </button>
          </div>

          {/* Cart Button */}
          <button
            onClick={() => setIsCartOpen(true)}
            className="flex items-center gap-2 bg-[#222222] hover:bg-[#2B2B2B] border border-[#FF6B00]/60 text-[#FFF8F0] px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold transition relative flex-shrink-0"
          >
            <ShoppingBag className="w-4 h-4 text-[#FF6B00]" />
            <span className="hidden sm:inline">કાર્ટ</span>
            <span className="bg-[#FF6B00] text-white text-xs font-extrabold px-2 py-0.5 rounded-full">
              {cartTotalCount}
            </span>
          </button>
        </div>
      </nav>

      {/* ==========================================
          MAIN CONTENT AREA
      ========================================== */}
      <main className="max-w-6xl mx-auto px-4 pt-5">
        {/* ------------------------------------------
            TAB 1: CUSTOMER FOOD MENU
        ------------------------------------------ */}
        {activeTab === 'menu' && (
          <div>
            {/* Search & Quick Add-on Info */}
            <div className="flex flex-col sm:flex-row gap-3 mb-4">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="વાનગી શોધો... (દા.ત. મટકા ગ્રીલ, ફ્રેન્કી, પફ, ટોસ્ટ, Pizza)"
                  className="w-full bg-[#1B1B1B] border border-neutral-800 focus:border-[#FF6B00] rounded-xl pl-10 pr-10 py-3 text-sm text-[#FFF8F0] placeholder-neutral-500 outline-none transition"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-white"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>

            {/* Category Filter Pills */}
            <div className="flex items-center gap-2 overflow-x-auto pb-3 mb-5 no-scrollbar">
              {CATEGORIES.map((cat) => {
                const isSelected = selectedCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    onClick={() => setSelectedCategory(cat.id)}
                    className={`flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs sm:text-sm font-bold border transition whitespace-nowrap ${
                      isSelected
                        ? 'bg-[#FF6B00] border-[#FF6B00] text-white shadow-md shadow-orange-600/30'
                        : 'bg-[#1A1A1A] border-neutral-800 text-neutral-300 hover:border-orange-500/40'
                    }`}
                  >
                    <span>{cat.icon}</span>
                    <span>{cat.gu}</span>
                  </button>
                );
              })}
            </div>

            {/* Menu Items Grid */}
            {filteredMenu.length === 0 ? (
              <div className="text-center py-16 bg-[#191919] rounded-2xl border border-neutral-800">
                <p className="text-lg font-bold text-neutral-300">કોઈ વાનગી મળી નથી</p>
                <p className="text-sm text-neutral-500 mt-1">
                  અન્ય કેટેગરી પસંદ કરો અથવા સર્ચ શબ્દ બદલો.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
                {filteredMenu.map((item) => {
                  const catObj = CATEGORIES.find((c) => c.id === item.category);
                  const inCartCount = cart
                    .filter((c) => c.itemId === item.id)
                    .reduce((sum, c) => sum + c.qty, 0);

                  return (
                    <div
                      key={item.id}
                      className={`bg-[#191919] border rounded-2xl p-3.5 flex items-center justify-between gap-3 transition ${
                        item.available
                          ? 'border-neutral-800/90 hover:border-[#FF6B00]/60 shadow-sm'
                          : 'border-red-900/40 opacity-60'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <FoodIllustration
                          category={item.category}
                          imageUrl={item.imageUrl}
                          name={item.nameGu}
                        />
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-orange-500/15 text-[#FF6B00]">
                              {catObj ? catObj.gu : item.category}
                            </span>
                            {item.isAmulIncluded && (
                              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-400/20 text-amber-300">
                                અમૂલ ચીઝ
                              </span>
                            )}
                          </div>
                          <h3 className="text-base font-bold text-[#FFF8F0] mt-1 leading-snug truncate">
                            {item.nameGu}
                          </h3>
                          {item.nameEn && (
                            <p className="text-xs text-neutral-400 truncate">
                              {item.nameEn}
                            </p>
                          )}
                          <div className="mt-1.5 flex items-center gap-2">
                            <span className="text-lg font-extrabold text-[#FF6B00]">
                              ₹{item.price}
                            </span>
                            {!item.available && (
                              <span className="text-xs font-bold text-red-400 bg-red-950/60 px-2 py-0.5 rounded">
                                Sold Out
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Add Button */}
                      <div className="flex flex-col items-end gap-1.5 flex-shrink-0">
                        <button
                          disabled={!item.available}
                          onClick={() => addToCart(item)}
                          className={`px-3.5 py-2 rounded-xl font-bold text-xs sm:text-sm flex items-center gap-1 transition ${
                            item.available
                              ? 'bg-[#FF6B00] hover:bg-orange-500 active:scale-95 text-white shadow-md shadow-orange-600/20'
                              : 'bg-neutral-800 text-neutral-500 cursor-not-allowed'
                          }`}
                        >
                          <Plus className="w-4 h-4" />
                          <span>ઉમેરો</span>
                        </button>
                        {inCartCount > 0 && (
                          <span className="text-[11px] font-bold text-emerald-400">
                            કાર્ટમાં: {inCartCount}
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ------------------------------------------
            TAB 2: REAL-TIME LIVE ORDERS (KITCHEN VIEW)
        ------------------------------------------ */}
        {activeTab === 'orders' && (
          <div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
              <div>
                <h2 className="text-xl font-extrabold text-[#FFF8F0] flex items-center gap-2">
                  <ChefHat className="w-6 h-6 text-[#FF6B00]" />
                  <span>લાઇવ કિચન અને ઓર્ડર ટ્રેકિંગ</span>
                </h2>
                <p className="text-xs sm:text-sm text-neutral-400 mt-0.5">
                  બધા નવા ઓર્ડર અહીં રિયલ-ટાઇમમાં તરત જ દેખાશે.
                </p>
              </div>
              <button
                onClick={() => setActiveTab('menu')}
                className="self-start sm:self-auto bg-[#222222] hover:bg-[#2C2C2C] border border-orange-500/40 text-orange-300 text-xs font-bold px-4 py-2 rounded-xl transition"
              >
                + નવો ઓર્ડર બનાવો
              </button>
            </div>

            {orders.length === 0 ? (
              <div className="bg-[#191919] border border-neutral-800 rounded-2xl p-10 text-center">
                <Clock className="w-12 h-12 text-neutral-600 mx-auto mb-3" />
                <h3 className="text-lg font-bold text-neutral-300">
                  હજુ સુધી કોઈ લાઇવ ઓર્ડર નથી
                </h3>
                <p className="text-sm text-neutral-500 mt-1 max-w-md mx-auto">
                  મેનુમાંથી વાનગીઓ કાર્ટમાં ઉમેરીને "લાઇવ ઓર્ડર મોકલો" પર ક્લિક કરશો એટલે ઓર્ડર અહીં તરત દેખાશે.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {orders.map((ord) => {
                  const statusConfig = {
                    pending: {
                      label: 'નવો ઓર્ડર (Pending)',
                      badge: 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                    },
                    preparing: {
                      label: 'બની રહ્યું છે (Preparing)',
                      badge: 'bg-blue-500/20 text-blue-300 border-blue-500/40'
                    },
                    ready: {
                      label: 'તૈયાર છે (Ready)',
                      badge: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                    },
                    completed: {
                      label: 'પૂર્ણ (Completed)',
                      badge: 'bg-neutral-700/40 text-neutral-400 border-neutral-700'
                    }
                  };
                  const currentSt = statusConfig[ord.status] || statusConfig.pending;

                  return (
                    <div
                      key={ord.id}
                      className="bg-[#191919] border border-neutral-800 rounded-2xl p-4 flex flex-col justify-between gap-3"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 border-b border-neutral-800 pb-3">
                          <div>
                            <span className="text-xs font-extrabold text-[#FF6B00]">
                              #{ord.orderNumber}
                            </span>
                            <h3 className="text-base font-bold text-[#FFF8F0]">
                              {ord.customerName} •{' '}
                              <span className="text-orange-300">{ord.tableOrParcel}</span>
                            </h3>
                            <p className="text-xs text-neutral-400">
                              સમય: {ord.timeFormatted}{' '}
                              {ord.customerPhone ? `| 📞 ${ord.customerPhone}` : ''}
                            </p>
                          </div>
                          <span
                            className={`text-xs font-bold px-2.5 py-1 rounded-full border ${currentSt.badge}`}
                          >
                            {currentSt.label}
                          </span>
                        </div>

                        {/* Ordered Items List */}
                        <div className="py-3 space-y-2">
                          {ord.items &&
                            ord.items.map((it, i) => (
                              <div
                                key={i}
                                className="flex items-start justify-between text-sm bg-[#131313] p-2.5 rounded-xl"
                              >
                                <div>
                                  <p className="font-bold text-[#FFF8F0]">
                                    {it.nameGu}{' '}
                                    <span className="text-[#FF6B00]">x {it.qty}</span>
                                  </p>
                                  {(it.amulButter || it.amulCheese) && (
                                    <div className="flex flex-wrap gap-1.5 mt-1">
                                      {it.amulButter && (
                                        <span className="text-[11px] bg-amber-500/20 text-amber-300 px-2 py-0.5 rounded font-semibold">
                                          + અમૂલ બટર (₹20)
                                        </span>
                                      )}
                                      {it.amulCheese && (
                                        <span className="text-[11px] bg-yellow-500/20 text-yellow-300 px-2 py-0.5 rounded font-semibold">
                                          + અમૂલ ચીઝ (₹20)
                                        </span>
                                      )}
                                    </div>
                                  )}
                                </div>
                                <span className="font-bold text-neutral-200">
                                  ₹{it.unitTotal * it.qty}
                                </span>
                              </div>
                            ))}
                        </div>

                        {ord.note && (
                          <p className="text-xs bg-orange-950/30 border border-orange-500/30 text-orange-200 px-3 py-2 rounded-lg">
                            <span className="font-bold">સૂચના:</span> {ord.note}
                          </p>
                        )}
                      </div>

                      {/* Order Footer & Status Controls */}
                      <div className="pt-2 border-t border-neutral-800 flex flex-wrap items-center justify-between gap-2">
                        <div className="text-base font-extrabold text-[#FF6B00]">
                          કુલ: ₹{ord.totalAmount}
                        </div>
                        <div className="flex items-center gap-1.5 flex-wrap">
                          {['pending', 'preparing', 'ready', 'completed'].map((st) => (
                            <button
                              key={st}
                              onClick={() => updateOrderStatus(ord.id, st)}
                              className={`px-2.5 py-1.5 rounded-lg text-xs font-bold capitalize transition ${
                                ord.status === st
                                  ? 'bg-[#FF6B00] text-white'
                                  : 'bg-[#242424] text-neutral-400 hover:text-white'
                              }`}
                            >
                              {st === 'pending'
                                ? 'Pending'
                                : st === 'preparing'
                                ? 'Preparing'
                                : st === 'ready'
                                ? 'Ready'
                                : 'Done'}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ------------------------------------------
            TAB 3: OWNER ADMIN MODE (REAL-TIME MENU EDITOR)
        ------------------------------------------ */}
        {activeTab === 'admin' && (
          <div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5 bg-[#1A1A1A] border border-orange-500/30 p-4 rounded-2xl">
              <div>
                <h2 className="text-xl font-extrabold text-[#FFF8F0] flex items-center gap-2">
                  <Settings className="w-5 h-5 text-[#FF6B00]" />
                  <span>ઓનર એડમિન પેનલ (Real-Time Menu Editor)</span>
                </h2>
                <p className="text-xs sm:text-sm text-neutral-400 mt-0.5">
                  અહીંથી ભાવ બદલો, નવી વાનગી ઉમેરો, ફોટો URL સેટ કરો અથવા Sold Out કરો — બધા ગ્રાહકોને તરત લાઇવ દેખાશે.
                </p>
              </div>
              <button
                onClick={() => setIsAddModalOpen(true)}
                className="bg-[#FF6B00] hover:bg-orange-500 text-white font-bold text-sm px-4 py-2.5 rounded-xl flex items-center gap-2 shadow-lg shadow-orange-600/25 transition self-start sm:self-auto"
              >
                <Plus className="w-4 h-4" />
                <span>નવી વાનગી ઉમેરો</span>
              </button>
            </div>

            {/* Admin Search */}
            <div className="mb-4 relative">
              <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="એડિટ કરવા માટે વાનગી શોધો..."
                className="w-full bg-[#1B1B1B] border border-neutral-800 focus:border-[#FF6B00] rounded-xl pl-10 pr-4 py-2.5 text-sm text-[#FFF8F0] outline-none"
              />
            </div>

            {/* Admin Items Table / Cards */}
            <div className="space-y-2.5">
              {filteredMenu.map((item) => (
                <div
                  key={item.id}
                  className="bg-[#191919] border border-neutral-800 rounded-xl p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3">
                    <FoodIllustration
                      category={item.category}
                      imageUrl={item.imageUrl}
                      name={item.nameGu}
                    />
                    <div>
                      <h3 className="font-bold text-[#FFF8F0] text-base">
                        {item.nameGu}{' '}
                        <span className="text-[#FF6B00] font-extrabold ml-1">
                          ₹{item.price}
                        </span>
                      </h3>
                      <p className="text-xs text-neutral-400">
                        {item.nameEn} • કેટેગરી:{' '}
                        {CATEGORIES.find((c) => c.id === item.category)?.gu || item.category}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 flex-wrap">
                    <button
                      onClick={() => toggleItemAvailability(item)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                        item.available
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                          : 'bg-red-500/20 text-red-300 border border-red-500/40'
                      }`}
                    >
                      {item.available ? '● In Stock' : '○ Sold Out'}
                    </button>

                    <button
                      onClick={() => setEditingItem({ ...item })}
                      className="px-3 py-1.5 rounded-lg text-xs font-bold bg-[#252525] hover:bg-[#303030] text-orange-300 flex items-center gap-1 transition"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>એડિટ</span>
                    </button>

                    <button
                      onClick={() => handleDeleteMenuItem(item)}
                      className="p-1.5 rounded-lg bg-red-950/40 hover:bg-red-900/60 text-red-400 transition"
                      title="Delete Item"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      {/* ==========================================
          BOTTOM FLOATING CART BAR (MOBILE & DESKTOP)
      ========================================== */}
      {cartTotalCount > 0 && !isCartOpen && (
        <div className="fixed bottom-4 left-4 right-4 z-30 max-w-2xl mx-auto">
          <button
            onClick={() => setIsCartOpen(true)}
            className="w-full bg-gradient-to-r from-[#FF6B00] to-orange-500 hover:from-orange-500 hover:to-[#FF6B00] text-white rounded-2xl p-3.5 sm:px-5 shadow-2xl shadow-orange-600/40 flex items-center justify-between transition transform active:scale-[0.99]"
          >
            <div className="flex items-center gap-3">
              <div className="bg-black/25 px-3 py-1 rounded-xl font-extrabold text-sm">
                {cartTotalCount} આઇટમ
              </div>
              <span className="font-bold text-sm sm:text-base">
                કાર્ટ જુઓ અને ઓર્ડર કરો
              </span>
            </div>
            <div className="flex items-center gap-2 font-extrabold text-lg">
              <span>₹{cartTotalPrice}</span>
              <ShoppingBag className="w-5 h-5" />
            </div>
          </button>
        </div>
      )}

      {/* ==========================================
          SLIDE-OUT CART & CHECKOUT DRAWER
      ========================================== */}
      {isCartOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/75 backdrop-blur-sm">
          <div className="w-full max-w-md bg-[#161616] h-full border-l border-neutral-800 flex flex-col justify-between overflow-hidden">
            {/* Drawer Header */}
            <div className="p-4 bg-[#1D1D1D] border-b border-neutral-800 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShoppingBag className="w-5 h-5 text-[#FF6B00]" />
                <h2 className="text-lg font-extrabold text-[#FFF8F0]">
                  તમારું કાર્ટ ({cartTotalCount})
                </h2>
              </div>
              <button
                onClick={() => setIsCartOpen(false)}
                className="p-2 rounded-xl bg-[#272727] text-neutral-300 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Cart Items & Extra Amul Checkboxes */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {cart.length === 0 ? (
                <div className="text-center py-16">
                  <ShoppingBag className="w-12 h-12 text-neutral-700 mx-auto mb-3" />
                  <p className="text-neutral-400 font-bold">તમારું કાર્ટ ખાલી છે</p>
                  <p className="text-xs text-neutral-500 mt-1">
                    મેનુમાંથી તમારી મનપસંદ સેન્ડવીચ કે ફ્રેન્કી ઉમેરો.
                  </p>
                </div>
              ) : (
                <>
                  {cart.map((entry) => {
                    const unitPrice =
                      entry.price +
                      (entry.amulButter ? 20 : 0) +
                      (entry.amulCheese ? 20 : 0);

                    return (
                      <div
                        key={entry.cartKey}
                        className="bg-[#1F1F1F] border border-neutral-800 rounded-2xl p-3.5"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <h3 className="font-bold text-[#FFF8F0] text-sm sm:text-base">
                              {entry.nameGu}
                            </h3>
                            <p className="text-xs text-neutral-400">
                              બેઝ ભાવ: ₹{entry.price}
                            </p>
                          </div>

                          {/* Qty Stepper */}
                          <div className="flex items-center gap-2 bg-[#141414] border border-neutral-700 rounded-xl px-2 py-1">
                            <button
                              onClick={() => updateCartQty(entry.cartKey, -1)}
                              className="p-1 text-neutral-300 hover:text-[#FF6B00]"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span className="text-sm font-extrabold w-5 text-center">
                              {entry.qty}
                            </span>
                            <button
                              onClick={() => updateCartQty(entry.cartKey, 1)}
                              className="p-1 text-neutral-300 hover:text-[#FF6B00]"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        {/* Optional Amul Butter (+₹20) & Amul Cheese (+₹20) Add-ons */}
                        {!entry.noAddons && (
                          <div className="mt-3 pt-2.5 border-t border-neutral-800/80 flex flex-wrap gap-2">
                            <button
                              type="button"
                              onClick={() => toggleCartAddon(entry.cartKey, 'amulButter')}
                              className={`flex items-center gap-1.5 text-xs font-bold px-2.5 py-1.5 rounded-lg border transition ${
                                entry.amulButter
                                  ? 'bg-[#FF6B00]/20 border-[#FF6B00] text-orange-200'
                                  : 'bg-[#151515] border-neutral-700 text-neutral-400'
                              }`}
                            >
                              <span
                                className={`w-3.5 h-3.5 rounded flex items-center justify-center ${
                                  entry.amulButter ? 'bg-[#FF6B00] text-white' : 'border border-neutral-600'
                                }`}
                              >
                                {entry.amulButter && <Check className="w-2.5 h-2.5" />}
                              </span>
                              <span>અમૂલ બટર (+₹20)</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => toggleCartAddon(entry.cartKey, 'amulCheese')}
                              className={`flex items-center gap-1.5 text-xs font-bold px-2.5 py-1.5 rounded-lg border transition ${
                                entry.amulCheese
                                  ? 'bg-amber-500/20 border-amber-400 text-amber-200'
                                  : 'bg-[#151515] border-neutral-700 text-neutral-400'
                              }`}
                            >
                              <span
                                className={`w-3.5 h-3.5 rounded flex items-center justify-center ${
                                  entry.amulCheese ? 'bg-amber-500 text-black' : 'border border-neutral-600'
                                }`}
                              >
                                {entry.amulCheese && <Check className="w-2.5 h-2.5" />}
                              </span>
                              <span>અમૂલ ચીઝ (+₹20)</span>
                            </button>
                          </div>
                        )}

                        <div className="mt-2 text-right text-sm font-extrabold text-[#FF6B00]">
                          કુલ: ₹{unitPrice * entry.qty}
                        </div>
                      </div>
                    );
                  })}

                  {/* Customer Info Form */}
                  <div className="bg-[#1C1C1C] border border-neutral-800 rounded-2xl p-3.5 space-y-2.5 mt-4">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-orange-300">
                      ગ્રાહકની વિગત
                    </h4>
                    <input
                      type="text"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="તમારું નામ (Name)"
                      className="w-full bg-[#131313] border border-neutral-700 focus:border-[#FF6B00] rounded-xl px-3 py-2 text-sm text-[#FFF8F0] outline-none"
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="tel"
                        value={customerPhone}
                        onChange={(e) => setCustomerPhone(e.target.value)}
                        placeholder="મોબાઇલ નંબર"
                        className="w-full bg-[#131313] border border-neutral-700 focus:border-[#FF6B00] rounded-xl px-3 py-2 text-sm text-[#FFF8F0] outline-none"
                      />
                      <select
                        value={tableOrParcel}
                        onChange={(e) => setTableOrParcel(e.target.value)}
                        className="w-full bg-[#131313] border border-neutral-700 focus:border-[#FF6B00] rounded-xl px-3 py-2 text-sm text-[#FFF8F0] outline-none"
                      >
                        <option value="Table 1">Table 1</option>
                        <option value="Table 2">Table 2</option>
                        <option value="Table 3">Table 3</option>
                        <option value="Table 4">Table 4</option>
                        <option value="Parcel / Takeaway">Parcel (પાર્સલ)</option>
                      </select>
                    </div>
                    <input
                      type="text"
                      value={orderNote}
                      onChange={(e) => setOrderNote(e.target.value)}
                      placeholder="ખાસ સૂચના (દા.ત. તીખું ઓછું, જૈન, કટિંગ)"
                      className="w-full bg-[#131313] border border-neutral-700 focus:border-[#FF6B00] rounded-xl px-3 py-2 text-sm text-[#FFF8F0] outline-none"
                    />
                  </div>
                </>
              )}
            </div>

            {/* Drawer Footer Actions */}
            {cart.length > 0 && (
              <div className="p-4 bg-[#1B1B1B] border-t border-neutral-800 space-y-2.5">
                <div className="flex items-center justify-between text-base font-extrabold">
                  <span className="text-neutral-300">કુલ ચૂકવવાપાત્ર રકમ:</span>
                  <span className="text-2xl text-[#FF6B00]">₹{cartTotalPrice}</span>
                </div>

                <button
                  disabled={isSubmittingOrder}
                  onClick={handlePlaceLiveOrder}
                  className="w-full bg-[#FF6B00] hover:bg-orange-500 text-white font-extrabold py-3 rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-orange-600/25 transition"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>
                    {isSubmittingOrder
                      ? 'ઓર્ડર મોકલાઈ રહ્યો છે...'
                      : 'લાઇવ ઓર્ડર મોકલો (Place Live Order)'}
                  </span>
                </button>

                <button
                  onClick={handleWhatsAppOrder}
                  className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold py-2.5 rounded-xl flex items-center justify-center gap-2 transition text-sm"
                >
                  <Send className="w-4 h-4" />
                  <span>WhatsApp પર ઓર્ડર કરો (94276 10930)</span>
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ==========================================
          ADMIN EDIT MODAL
      ========================================== */}
      {editingItem && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveEditedItem}
            className="bg-[#1A1A1A] border border-orange-500/40 rounded-2xl w-full max-w-md p-5 space-y-3.5"
          >
            <div className="flex items-center justify-between border-b border-neutral-800 pb-3">
              <h3 className="text-lg font-extrabold text-[#FFF8F0]">
                વાનગી એડિટ કરો
              </h3>
              <button
                type="button"
                onClick={() => setEditingItem(null)}
                className="text-neutral-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div>
              <label className="text-xs font-bold text-neutral-400 block mb-1">
                ગુજરાતી નામ
              </label>
              <input
                type="text"
                required
                value={editingItem.nameGu}
                onChange={(e) =>
                  setEditingItem({ ...editingItem, nameGu: e.target.value })
                }
                className="w-full bg-[#121212] border border-neutral-700 rounded-xl px-3 py-2 text-sm text-white"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-bold text-neutral-400 block mb-1">
                  કિંમત (₹)
                </label>
                <input
                  type="number"
                  required
                  value={editingItem.price}
                  onChange={(e) =>
                    setEditingItem({ ...editingItem, price: e.target.value })
                  }
                  className="w-full bg-[#121212] border border-neutral-700 rounded-xl px-3 py-2 text-sm text-white"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-neutral-400 block mb-1">
                  કેટેગરી
                </label>
                <select
                  value={editingItem.category}
                  onChange={(e) =>
                    setEditingItem({ ...editingItem, category: e.target.value })
                  }
                  className="w-full bg-[#121212] border border-neutral-700 rounded-xl px-3 py-2 text-sm text-white"
                >
                  {CATEGORIES.filter((c) => c.id !== 'all').map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.gu}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-neutral-400 block mb-1">
                ફોટો URL (વૈકલ્પિક)
              </label>
              <input
                type="url"
                value={editingItem.imageUrl || ''}
                onChange={(e) =>
                  setEditingItem({ ...editingItem, imageUrl: e.target.value })
                }
                placeholder="https://example.com/sandwich.jpg"
                className="w-full bg-[#121212] border border-neutral-700 rounded-xl px-3 py-2 text-sm text-white"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingItem(null)}
                className="px-4 py-2 rounded-xl bg-neutral-800 text-neutral-300 text-sm font-bold"
              >
                રદ કરો
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-[#FF6B00] text-white text-sm font-bold"
              >
                સેવ કરો
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ==========================================
          ADMIN ADD NEW ITEM MODAL
      ========================================== */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleAddNewItem}
            className="bg-[#1A1A1A] border border-orange-500/40 rounded-2xl w-full max-w-md p-5 space-y-3.5"
          >
            <div className="flex items-center justify-between border-b border-neutral-800 pb-3">
              <h3 className="text-lg font-extrabold text-[#FFF8F0]">
                મેનુમાં નવી વાનગી ઉમેરો
              </h3>
              <button
                type="button"
                onClick={() => setIsAddModalOpen(false)}
                className="text-neutral-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div>
              <label className="text-xs font-bold text-neutral-400 block mb-1">
                વાનગીનું નામ (ગુજરાતીમાં) *
              </label>
              <input
                type="text"
                required
                value={newItemForm.nameGu}
                onChange={(e) =>
                  setNewItemForm({ ...newItemForm, nameGu: e.target.value })
                }
                placeholder="દા.ત. સ્પે. ચોકલેટ ચીઝ ગ્રીલ"
                className="w-full bg-[#121212] border border-neutral-700 rounded-xl px-3 py-2 text-sm text-white"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-neutral-400 block mb-1">
                English Name (વૈકલ્પિક)
              </label>
              <input
                type="text"
                value={newItemForm.nameEn}
                onChange={(e) =>
                  setNewItemForm({ ...newItemForm, nameEn: e.target.value })
                }
                placeholder="e.g. Special Chocolate Cheese Grill"
                className="w-full bg-[#121212] border border-neutral-700 rounded-xl px-3 py-2 text-sm text-white"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-bold text-neutral-400 block mb-1">
                  કિંમત (₹) *
                </label>
                <input
                  type="number"
                  required
                  value={newItemForm.price}
                  onChange={(e) =>
                    setNewItemForm({ ...newItemForm, price: e.target.value })
                  }
                  placeholder="120"
                  className="w-full bg-[#121212] border border-neutral-700 rounded-xl px-3 py-2 text-sm text-white"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-neutral-400 block mb-1">
                  કેટેગરી
                </label>
                <select
                  value={newItemForm.category}
                  onChange={(e) =>
                    setNewItemForm({ ...newItemForm, category: e.target.value })
                  }
                  className="w-full bg-[#121212] border border-neutral-700 rounded-xl px-3 py-2 text-sm text-white"
                >
                  {CATEGORIES.filter((c) => c.id !== 'all').map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.gu}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-neutral-400 block mb-1">
                ફોટો URL (વૈકલ્પિક)
              </label>
              <input
                type="url"
                value={newItemForm.imageUrl}
                onChange={(e) =>
                  setNewItemForm({ ...newItemForm, imageUrl: e.target.value })
                }
                placeholder="https://..."
                className="w-full bg-[#121212] border border-neutral-700 rounded-xl px-3 py-2 text-sm text-white"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsAddModalOpen(false)}
                className="px-4 py-2 rounded-xl bg-neutral-800 text-neutral-300 text-sm font-bold"
              >
                રદ કરો
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-[#FF6B00] text-white text-sm font-bold"
              >
                ઉમેરો
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}