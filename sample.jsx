import React, { useState, useEffect, useRef } from 'react';
import { ShoppingCart, ChefHat, X, ChevronLeft, ChevronRight, Plus, Minus, Edit3, Save, Trash2, Info, Check, Loader, Globe, Settings, Image as ImageIcon, RefreshCcw, Sparkles, MessageCircle, Send, Wine, Award } from 'lucide-react';
import { initializeApp } from 'firebase/app';
import { getAuth, signInWithCustomToken, signInAnonymously, onAuthStateChanged } from 'firebase/auth';
import { getFirestore, collection, addDoc, updateDoc, deleteDoc, doc, onSnapshot, query, orderBy, setDoc } from 'firebase/firestore';

// --- Firebase Config ---
const firebaseConfig = JSON.parse(__firebase_config);
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const appId = typeof __app_id !== 'undefined' ? __app_id : 'default-app-id';

// --- Gemini API Helper ---
const callGemini = async (prompt, systemInstruction = "") => {
    const apiKey = ""; // Provided by environment
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-09-2025:generateContent?key=${apiKey}`;

    const payload = {
        contents: [{ parts: [{ text: prompt }] }],
        systemInstruction: { parts: [{ text: systemInstruction }] }
    };

    try {
        const response = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        if (!response.ok) throw new Error('Gemini API Error');

        const data = await response.json();
        return data.candidates?.[0]?.content?.parts?.[0]?.text || "Sorry, the chef is busy cooking!";
    } catch (error) {
        console.error("Gemini Error:", error);
        return "Chef is busy right now! Please try again later.";
    }
};

// --- Translations ---
const TRANSLATIONS = {
    th: {
        coverTitle: 'GUSTOSO',
        coverSubtitle: 'อาหารอิตาเลียนต้นตำรับ',
        reservedFor: 'จองสำหรับ',
        tapToOpen: 'แตะเพื่อเปิด',
        swipeToOpen: 'ปัดซ้ายเพื่อเปิด',
        welcomeTitle: 'ยินดีต้อนรับ',
        welcomeMsg: '"การทำอาหารคือความรัก" เราคัดสรรวัตถุดิบที่ดีที่สุดเพื่อความสุขของคุณ',
        signature: 'เมนูแนะนำ',
        pizzaStation: 'พิซซ่าเตาถ่าน',
        pastaMain: 'พาสต้า & จานหลัก',
        dessert: 'ของหวาน',
        addToOrder: 'ใส่ตะกร้า',
        confirmOrder: 'ยืนยันออเดอร์',
        yourTable: 'รายการอาหารโต๊ะของคุณ',
        total: 'รวมทั้งสิ้น',
        size: 'เลือกขนาด',
        toppings: 'ท็อปปิ้งเพิ่มเติม',
        cartEmpty: 'ยังไม่มีรายการอาหารในตะกร้า',
        adminMode: 'โหมดจัดการ',
        addItem: 'เพิ่มเมนู',
        close: 'ปิด',
        chefsChoice: 'เชฟแนะนำ',
        bestPairing: 'จับคู่ไวน์ดีเยี่ยม',
        save: 'บันทึก',
        saving: 'กำลังบันทึก...',
        delete: 'ลบ',
        price: 'ราคา',
        name: 'ชื่อเมนู',
        desc: 'คำอธิบาย',
        settings: 'ตั้งค่าร้านค้า',
        shopName: 'ชื่อร้าน',
        subtitle: 'คำโปรย / สโลแกน',
        logoUrl: 'URL รูปโลโก้',
        bgUrl: 'URL รูปพื้นหลัง',
        update: 'อัปเดตข้อมูล',
        defaultLogo: 'ใช้ไอคอนเชฟเริ่มต้นหากเว้นว่าง',
        reset: 'คืนค่าเริ่มต้น',
        askChef: 'ถามเชฟ ✨',
        chatPlaceholder: 'ถามเกี่ยวกับเมนูอาหาร...',
        generateDesc: 'สร้างคำบรรยาย ✨',
        generating: 'กำลังคิด...',
        chefGreeting: 'สวัสดีครับ! ผมคือผู้ช่วยเชฟอัจฉริยะ วันนี้รับอะไรดีครับ? หรือให้ผมแนะนำเมนูให้ไหม?',
        you: 'คุณ',
        askPairing: 'จับคู่ไวน์/เครื่องดื่ม ✨',
        pairingLabel: 'เครื่องดื่มที่แนะนำ:',
        pairingLoading: 'เชฟกำลังเลือกเครื่องดื่ม...'
    },
    en: {
        coverTitle: 'GUSTOSO',
        coverSubtitle: 'Cucina Italiana',
        reservedFor: 'RESERVED FOR',
        tapToOpen: 'TAP TO OPEN',
        swipeToOpen: 'SWIPE LEFT TO OPEN',
        welcomeTitle: 'Benvenuto',
        welcomeMsg: '"Cooking is an act of love." We select only the finest ingredients for your joy.',
        signature: "Chef's Signature",
        pizzaStation: 'Pizza Station',
        pastaMain: 'Pasta & Mains',
        dessert: 'Dolce (Dessert)',
        addToOrder: 'Add to Order',
        confirmOrder: 'Confirm Order',
        yourTable: 'Your Table',
        total: 'Total',
        size: 'Select Size',
        toppings: 'Extra Toppings',
        cartEmpty: 'Your cart is empty',
        adminMode: 'ADMIN MODE',
        addItem: 'Add Item',
        close: 'Close',
        chefsChoice: "Chef's Choice",
        bestPairing: "Best Pairing",
        save: 'Save',
        saving: 'Saving...',
        delete: 'Delete',
        price: 'Price',
        name: 'Name',
        desc: 'Description',
        settings: 'Shop Settings',
        shopName: 'Shop Name',
        subtitle: 'Subtitle / Slogan',
        logoUrl: 'Logo Image URL',
        bgUrl: 'Background Image URL',
        update: 'Update Settings',
        defaultLogo: 'Leave empty for default Chef Icon',
        reset: 'Reset Default',
        askChef: 'Ask Chef ✨',
        chatPlaceholder: 'Ask about the menu...',
        generateDesc: 'Magic Desc ✨',
        generating: 'Thinking...',
        chefGreeting: 'Ciao! I am your AI Chef Assistant. How can I help you choose the perfect dish today?',
        you: 'You',
        askPairing: 'Pairing Suggestion ✨',
        pairingLabel: 'Best paired with:',
        pairingLoading: 'Sommelier is selecting...'
    }
};

// --- Seed Data (Menu) ---
const SEED_MENU_ITEMS = [
    { name: 'Pizza Margherita', description: 'ซอสมะเขือเทศ San Marzano, มอสซาเรลล่าสด, โหระพา', price: 320, category: 'Pizza', image: 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&q=80&w=500', isSignature: true, options: { size: ['S', 'M', 'L'], toppings: ['Extra Cheese', 'Parma Ham'] } },
    { name: 'Pepperoni Pizza', description: 'เปปเปอโรนีนำเข้า, มอสซาเรลล่าชีส', price: 380, category: 'Pizza', image: 'https://images.unsplash.com/photo-1628840042765-356cda07504e?auto=format&fit=crop&q=80&w=500', isSignature: false, options: { size: ['S', 'M', 'L'], toppings: ['Extra Cheese'] } },
    { name: 'Truffle Pasta', description: 'พาสต้าเส้นสด ซอสครีมเห็ดทรัฟเฟิลดำ', price: 450, category: 'Pasta', image: 'https://images.unsplash.com/photo-1473093295043-cdd812d0e601?auto=format&fit=crop&q=80&w=500', isSignature: false, options: { size: ['S', 'M', 'L'], toppings: ['Extra Cheese'] } },
    { name: 'Wagyu Ribeye', description: 'เนื้อวากิว A4 ย่างถ่าน เสิร์ฟพร้อมมันบด', price: 1250, category: 'Main', image: 'https://images.unsplash.com/photo-1546964124-0cce460f38ef?auto=format&fit=crop&q=80&w=500', isSignature: true, options: { doneness: ['Rare', 'Medium', 'Well Done'] } },
    { name: 'Carbonara', description: 'สปาเก็ตตี้คาโบนาร่าสูตรโรมัน แท้', price: 290, category: 'Pasta', image: 'https://images.unsplash.com/photo-1612874742237-6526221588e3?auto=format&fit=crop&q=80&w=500', isSignature: false, options: null },
    { name: 'Tiramisu', description: 'ทีรามิสูสูตรดั้งเดิม', price: 220, category: 'Dessert', image: 'https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?auto=format&fit=crop&q=80&w=500', isSignature: false, options: null },
    { name: 'Panna Cotta', description: 'พานาคอตต้าวานิลลา', price: 180, category: 'Dessert', image: 'https://images.unsplash.com/photo-1488477181946-6428a029177b?auto=format&fit=crop&q=80&w=500', isSignature: false, options: null }
];

// --- Default Settings ---
const DEFAULT_SETTINGS = {
    name: 'GUSTOSO',
    subtitle: 'Cucina Italiana',
    logo: '',
    background: 'https://images.unsplash.com/photo-1541532713592-79a0317b6b77?q=80&w=1920&auto=format&fit=crop'
};

// --- Utilities ---
const useMediaQuery = (query) => {
    const [matches, setMatches] = useState(false);
    useEffect(() => {
        const media = window.matchMedia(query);
        if (media.matches !== matches) setMatches(media.matches);
        const listener = () => setMatches(media.matches);
        media.addEventListener('change', listener);
        return () => media.removeEventListener('change', listener);
    }, [matches, query]);
    return matches;
};

// --- Components ---
const WoodBackground = ({ image }) => (
    <div
        className="absolute inset-0 bg-stone-900 z-0 transition-all duration-1000"
        style={{
            backgroundImage: `url('${image && image.length > 10 ? image : DEFAULT_SETTINGS.background}')`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            filter: 'brightness(0.6) contrast(1.1)'
        }}
    />
);

const PaperTexture = () => (
    <div className="absolute inset-0 pointer-events-none opacity-60 mix-blend-multiply z-0" style={{ backgroundImage: `url("https://www.transparenttextures.com/patterns/cream-paper.png")`, backgroundSize: '300px' }} />
);

// --- Main App ---
export default function App() {
    const [user, setUser] = useState(null);
    const [menuItems, setMenuItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [cart, setCart] = useState([]);
    const [lang, setLang] = useState('th');

    // Settings State
    const [shopSettings, setShopSettings] = useState(DEFAULT_SETTINGS);

    // Page State
    const [currentPage, setCurrentPage] = useState(0);
    const totalPages = 4;

    const [isAdmin, setIsAdmin] = useState(false);
    const [selectedItem, setSelectedItem] = useState(null);
    const [originRect, setOriginRect] = useState(null);
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [showAddModal, setShowAddModal] = useState(false);
    const [showSettingsModal, setShowSettingsModal] = useState(false);
    const [isChatOpen, setIsChatOpen] = useState(false);

    const isDesktop = useMediaQuery('(min-width: 768px)');

    // Main Swipe Logic (Page Turn)
    const [touchStart, setTouchStart] = useState(null);
    const [touchEnd, setTouchEnd] = useState(null);

    const t = TRANSLATIONS[lang];

    // --- Auth & Data ---
    useEffect(() => {
        const initAuth = async () => {
            if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) await signInWithCustomToken(auth, __initial_auth_token);
            else await signInAnonymously(auth);
        };
        initAuth();
        onAuthStateChanged(auth, setUser);
    }, []);

    useEffect(() => {
        if (!user) return;

        const qMenu = query(collection(db, 'artifacts', appId, 'public', 'data', 'menu_items'), orderBy('name'));
        const unsubMenu = onSnapshot(qMenu, async (snap) => {
            const items = snap.docs.map(d => ({ id: d.id, ...d.data() }));
            if (items.length === 0) {
                setLoading(true);
                for (const i of SEED_MENU_ITEMS) await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'menu_items'), i);
            } else {
                setMenuItems(items);
                setLoading(false);
            }
        });

        const settingsRef = doc(db, 'artifacts', appId, 'public', 'data', 'settings', 'general');
        const unsubSettings = onSnapshot(settingsRef, async (docSnap) => {
            if (docSnap.exists()) {
                const data = docSnap.data();
                setShopSettings({
                    name: data.name || DEFAULT_SETTINGS.name,
                    subtitle: data.subtitle || DEFAULT_SETTINGS.subtitle,
                    logo: data.logo || '',
                    background: data.background || DEFAULT_SETTINGS.background
                });
            } else {
                await setDoc(settingsRef, DEFAULT_SETTINGS);
                setShopSettings(DEFAULT_SETTINGS);
            }
        });

        return () => {
            unsubMenu();
            unsubSettings();
        };
    }, [user]);

    // --- Handlers ---
    const handleItemAction = (action, payload) => {
        if (!user) return;
        const colRef = collection(db, 'artifacts', appId, 'public', 'data', 'menu_items');
        if (action === 'add') { addDoc(colRef, { ...payload, price: parseInt(payload.price) }); setShowAddModal(false); }
        if (action === 'update') { updateDoc(doc(colRef, payload.id), payload.updates); }
        if (action === 'delete') { if (confirm(t.delete + '?')) deleteDoc(doc(colRef, payload.id)); }
    };

    const handleSettingsUpdate = async (newSettings) => {
        if (!user) return;
        const settingsRef = doc(db, 'artifacts', appId, 'public', 'data', 'settings', 'general');
        try {
            await setDoc(settingsRef, newSettings, { merge: true });
            return true;
        } catch (e) {
            console.error("Error updating settings:", e);
            return false;
        }
    };

    const cartActions = {
        add: (item, opts) => { setCart(p => [...p, { ...item, cartId: Date.now(), selectedOptions: opts }]); setSelectedItem(null); setOriginRect(null); },
        remove: (id) => setCart(p => p.filter(i => i.cartId !== id))
    };

    const toggleLanguage = () => {
        setLang(prev => prev === 'th' ? 'en' : 'th');
    };

    const changePage = (dir) => {
        if (dir === 'next' && currentPage < totalPages) {
            if (isDesktop) {
                if (currentPage === 0) setCurrentPage(1);
                else setCurrentPage(p => Math.min(p + 2, totalPages));
            } else {
                setCurrentPage(p => p + 1);
            }
        }
        if (dir === 'prev' && currentPage > 0) {
            if (isDesktop) {
                if (currentPage === 1) setCurrentPage(0);
                else setCurrentPage(p => Math.max(p - 2, 0));
            } else {
                setCurrentPage(p => p - 1);
            }
        }
    };

    const onTouchStart = (e) => { setTouchEnd(null); setTouchStart(e.targetTouches[0].clientX); };
    const onTouchMove = (e) => setTouchEnd(e.targetTouches[0].clientX);
    const onTouchEnd = () => {
        if (!touchStart || !touchEnd) return;
        const dist = touchStart - touchEnd;
        if (dist > 50) changePage('next');
        if (dist < -50) changePage('prev');
    };

    const handleSelectItem = (item, e) => {
        const imgElement = e.currentTarget.querySelector('img');
        if (imgElement) {
            const rect = imgElement.getBoundingClientRect();
            setOriginRect(rect);
        }
        setSelectedItem(item);
    };

    if (loading) return <div className="h-screen bg-stone-900 flex items-center justify-center text-yellow-500"><Loader className="animate-spin mr-2" /> {lang === 'th' ? 'กำลังเตรียมเมนู...' : 'Preparing Menu...'}</div>;

    const sigItems = menuItems.filter(i => i.isSignature);
    const pizzaItems = menuItems.filter(i => i.category === 'Pizza');
    const mainItems = menuItems.filter(i => !i.isSignature && ['Pasta', 'Main'].includes(i.category));
    const dessertItems = menuItems.filter(i => !i.isSignature && i.category === 'Dessert');

    return (
        <div className="h-[100svh] w-full flex flex-col items-center justify-center overflow-hidden font-sans text-stone-800 bg-black selection:bg-yellow-200 fixed inset-0">

            <WoodBackground image={shopSettings.background} />
            <div className="absolute inset-0 bg-black/30 pointer-events-none z-0" />

            {/* --- IMPORT FONT --- */}
            <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Noto+Serif+Thai:wght@400;700&family=Playfair+Display:ital,wght@0,400;0,700;1,400&display=swap');
        .font-serif-thai { font-family: 'Noto Serif Thai', 'Playfair Display', serif; }
        .text-shadow-sm { text-shadow: 0 1px 2px rgba(0,0,0,0.5); }
      `}</style>

            {/* --- FLIPBOOK CONTAINER --- */}
            <div
                className="relative z-10 w-[90%] md:w-full max-w-5xl h-[80svh] md:h-[80vh] flex items-center justify-center perspective-1500"
                onTouchStart={onTouchStart} onTouchMove={onTouchMove} onTouchEnd={onTouchEnd}
            >
                <div className={`hidden md:block absolute transition-all duration-1000 w-4 h-[97%] bg-gradient-to-r from-red-950 via-red-900 to-red-950 rounded-sm z-10 shadow-2xl ${currentPage === 0 ? 'opacity-0' : 'opacity-100 left-1/2 -translate-x-1/2'}`} />

                <BookSheet
                    index={0} totalPages={totalPages} currentPage={currentPage} isDesktop={isDesktop}
                    front={
                        <CoverPage
                            isDesktop={isDesktop}
                            t={t}
                            settings={shopSettings}
                            isAdmin={isAdmin}
                            onOpenSettings={() => setShowSettingsModal(true)}
                        />
                    }
                    back={<IntroPage t={t} />}
                    onCoverClick={() => currentPage === 0 && changePage('next')}
                />

                <BookSheet
                    index={1} totalPages={totalPages} currentPage={currentPage} isDesktop={isDesktop}
                    front={<MenuPage title={t.signature} items={sigItems} pageNum={1} isAdmin={isAdmin} onAction={handleItemAction} onSelect={handleSelectItem} onClose={() => setCurrentPage(0)} t={t} />}
                    back={<div className="w-full h-full bg-[#f6f3ea] relative"><PaperTexture /></div>}
                />

                <BookSheet
                    index={2} totalPages={totalPages} currentPage={currentPage} isDesktop={isDesktop}
                    front={<MenuPage title={t.pizzaStation} items={pizzaItems} pageNum={2} isAdmin={isAdmin} onAction={handleItemAction} onSelect={handleSelectItem} onClose={() => setCurrentPage(0)} isRightPage={true} t={t} />}
                    back={<div className="w-full h-full bg-[#f6f3ea] relative"><PaperTexture /></div>}
                />

                <BookSheet
                    index={3} totalPages={totalPages} currentPage={currentPage} isDesktop={isDesktop}
                    front={<MenuPage title={t.pastaMain} items={mainItems} pageNum={3} isAdmin={isAdmin} onAction={handleItemAction} onSelect={handleSelectItem} onClose={() => setCurrentPage(0)} t={t} />}
                    back={<div className="w-full h-full bg-[#f6f3ea] relative"><PaperTexture /></div>}
                />

                <BookSheet
                    index={4} totalPages={totalPages} currentPage={currentPage} isDesktop={isDesktop}
                    front={<MenuPage title={t.dessert} items={dessertItems} pageNum={4} isAdmin={isAdmin} onAction={handleItemAction} onSelect={handleSelectItem} onClose={() => setCurrentPage(0)} isRightPage={true} t={t} />}
                    back={<div className="w-full h-full bg-[#f6f3ea] relative"><PaperTexture /></div>}
                />
            </div>

            {/* --- CONTROLS --- */}
            {currentPage > 0 && (
                <div className="fixed bottom-6 z-50 flex items-center gap-5 bg-black/70 backdrop-blur-xl px-6 py-3 rounded-full shadow-[0_8px_32px_rgba(0,0,0,0.5)] border border-white/10 ring-1 ring-white/5 transition-all hover:bg-black/80">

                    {/* Language */}
                    <button
                        onClick={toggleLanguage}
                        className="w-10 h-10 rounded-full border border-yellow-400/50 text-yellow-400 font-serif font-bold flex items-center justify-center hover:bg-yellow-400/20 transition-all text-xs tracking-widest shadow-sm"
                    >
                        {lang.toUpperCase()}
                    </button>

                    {/* Admin Toggle */}
                    <button onClick={() => setIsAdmin(!isAdmin)} className={`p-2 rounded-full transition-all ${isAdmin ? 'text-yellow-400 bg-yellow-400/10' : 'text-white/90 hover:text-yellow-400'}`}>
                        <Edit3 size={20} strokeWidth={1.5} />
                    </button>

                    {/* Settings (Admin Only) */}
                    {isAdmin && (
                        <button onClick={() => setShowSettingsModal(true)} className="p-2 rounded-full text-white/90 hover:text-yellow-400 transition-all">
                            <Settings size={20} strokeWidth={1.5} />
                        </button>
                    )}

                    <div className="h-8 w-px bg-white/20 mx-1 hidden md:block"></div>

                    {/* Navigation */}
                    <div className="flex items-center gap-4">
                        <button onClick={() => changePage('prev')} disabled={currentPage === 0} className="text-white/90 hover:text-yellow-400 disabled:opacity-30 transition-colors">
                            <ChevronLeft size={28} strokeWidth={1.5} />
                        </button>
                        <span className="text-yellow-400 font-serif italic text-lg w-16 text-center tracking-widest text-shadow-sm">
                            {isDesktop ? (currentPage === 0 ? 'Cover' : `${currentPage}/${totalPages}`) : (currentPage === 0 ? 'Cover' : `Pg ${currentPage}`)}
                        </span>
                        <button onClick={() => changePage('next')} disabled={currentPage >= totalPages} className="text-white/90 hover:text-yellow-400 disabled:opacity-30 transition-colors">
                            <ChevronRight size={28} strokeWidth={1.5} />
                        </button>
                    </div>

                    {/* Cart Button */}
                    <button onClick={() => setIsMenuOpen(true)} className="relative p-3 bg-yellow-500 text-stone-900 rounded-full shadow-[0_0_20px_rgba(234,179,8,0.5)] hover:bg-yellow-400 hover:scale-105 transition-all">
                        <ShoppingCart size={20} strokeWidth={2} />
                        {cart.length > 0 && <span className="absolute -top-1 -right-1 bg-red-600 text-white text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center shadow-sm border border-black/20">{cart.length}</span>}
                    </button>
                </div>
            )}

            {/* --- ASK CHEF BUTTON (Bottom Right) --- */}
            <button
                onClick={() => setIsChatOpen(true)}
                className="fixed bottom-6 right-6 z-50 bg-gradient-to-r from-red-600 to-red-800 text-white p-4 rounded-full shadow-2xl hover:scale-110 transition-transform animate-bounce-slow"
            >
                <Sparkles size={24} />
            </button>

            {/* --- MODALS --- */}
            {showAddModal && <AddItemModal onClose={() => setShowAddModal(false)} onAdd={(data) => handleItemAction('add', data)} t={t} lang={lang} />}
            {showSettingsModal && <SettingsModal onClose={() => setShowSettingsModal(false)} currentSettings={shopSettings} onUpdate={handleSettingsUpdate} t={t} />}
            {isChatOpen && <ChatBot onClose={() => setIsChatOpen(false)} menuItems={menuItems} cart={cart} t={t} lang={lang} />}

            {/* Item Drawer with Magic Motion & Swipe */}
            {selectedItem && (
                <ItemDrawer
                    item={selectedItem}
                    originRect={originRect}
                    onClose={() => { setSelectedItem(null); setOriginRect(null); }}
                    onAdd={cartActions.add}
                    t={t}
                    lang={lang}
                />
            )}

            {isMenuOpen && <CartDrawer cart={cart} onClose={() => setIsMenuOpen(false)} onRemove={cartActions.remove} total={cart.reduce((s, i) => s + i.price, 0)} t={t} />}

            <style>{`
        .perspective-1500 { perspective: 1500px; }
        .transform-style-3d { transform-style: preserve-3d; }
        .backface-hidden { backface-visibility: hidden; }
        .rotate-y-0 { transform: rotateY(0deg); }
        .rotate-y-180 { transform: rotateY(180deg); }
        .-rotate-y-180 { transform: rotateY(-180deg); }
        .duration-flip { transition-duration: 800ms; }
        .ease-book { transition-timing-function: cubic-bezier(0.645, 0.045, 0.355, 1.000); }
        .book-shadow { box-shadow: 5px 5px 20px rgba(0,0,0,0.2); }
        .scrollbar-hide::-webkit-scrollbar { display: none; }
        .scrollbar-hide { -ms-overflow-style: none; scrollbar-width: none; }
        .origin-left { transform-origin: left; }
        .origin-right { transform-origin: right; }
        .pb-safe { padding-bottom: env(safe-area-inset-bottom, 20px); }
        @keyframes slide-up { from { transform: translateY(100%); } to { transform: translateY(0); } }
        .animate-slide-up { animation: slide-up 0.35s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
        
        /* Magic Motion Styles */
        .magic-image-transition {
            transition: all 0.5s cubic-bezier(0.16, 1, 0.3, 1);
        }
        @keyframes bounce-slow {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-5px); }
        }
        .animate-bounce-slow { animation: bounce-slow 3s infinite; }
      `}</style>
        </div>
    );
}

// --- AI COMPONENTS ---

const ChatBot = ({ onClose, menuItems, cart, t, lang }) => {
    const [messages, setMessages] = useState([{ role: 'bot', text: t.chefGreeting }]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const scrollRef = useRef(null);

    useEffect(() => {
        scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
    }, [messages]);

    const handleSend = async () => {
        if (!input.trim()) return;
        const userMsg = input;
        setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
        setInput('');
        setLoading(true);

        const cartContext = cart.length > 0
            ? `Customer currently has these items in their cart: ${cart.map(i => i.name).join(', ')}. `
            : `Customer has an empty cart. `;

        const systemPrompt = `You are a helpful and charming Italian Chef AI assistant for a restaurant called GUSTOSO. 
    Language: ${lang === 'th' ? 'Thai (Informal, Polite)' : 'English'}.
    Here is the restaurant menu JSON: ${JSON.stringify(menuItems)}.
    ${cartContext}
    Answer customer questions about the menu, recommend dishes based on ingredients or taste, and suggest wine pairings.
    If the customer has items in their cart, suggest complementary dishes (e.g. if they have pizza, suggest a salad or wine).
    Keep answers concise, appetizing, and friendly. Use emojis like 🍕, 🍝, 🍷.`;

        const response = await callGemini(userMsg, systemPrompt);
        setMessages(prev => [...prev, { role: 'bot', text: response }]);
        setLoading(false);
    };

    return (
        <div className="fixed inset-0 z-[80] flex items-end justify-center pointer-events-none">
            <div className="absolute inset-0 bg-black/20 pointer-events-auto" onClick={onClose} />
            <div className="w-full md:max-w-sm h-[60%] bg-white rounded-t-3xl shadow-2xl pointer-events-auto flex flex-col overflow-hidden animate-slide-up font-serif-thai">
                <div className="bg-red-800 text-white p-4 flex justify-between items-center shadow-md">
                    <div className="flex items-center gap-2">
                        <ChefHat size={20} />
                        <span className="font-bold font-serif">{t.askChef}</span>
                    </div>
                    <button onClick={onClose}><X size={18} /></button>
                </div>
                <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-stone-50" ref={scrollRef}>
                    {messages.map((m, i) => (
                        <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                            <div className={`max-w-[80%] p-3 rounded-2xl text-sm ${m.role === 'user' ? 'bg-red-700 text-white rounded-tr-none' : 'bg-white border border-stone-200 text-stone-800 rounded-tl-none shadow-sm'}`}>
                                {m.text}
                            </div>
                        </div>
                    ))}
                    {loading && <div className="text-xs text-stone-400 animate-pulse ml-2">{t.generating}</div>}
                </div>
                <div className="p-3 bg-white border-t flex gap-2">
                    <input
                        className="flex-1 border rounded-full px-4 py-2 text-sm focus:outline-none focus:border-red-500"
                        placeholder={t.chatPlaceholder}
                        value={input}
                        onChange={e => setInput(e.target.value)}
                        onKeyDown={e => e.key === 'Enter' && handleSend()}
                    />
                    <button onClick={handleSend} disabled={loading} className="bg-red-800 text-white p-2 rounded-full hover:bg-red-700 disabled:opacity-50">
                        <Send size={18} />
                    </button>
                </div>
            </div>
        </div>
    );
};

// --- LOGIC COMPONENTS ---

const BookSheet = ({ index, currentPage, totalPages, isDesktop, front, back, onCoverClick }) => {
    let rotation = 'rotate-y-0';
    let position = 'left-0 md:left-1/2 md:-translate-x-1/2';
    let zIndex = (totalPages - index) * 10;

    if (isDesktop) {
        position = 'left-1/2 md:w-[45%] w-full h-[96%] top-[2%] origin-left';
        if (currentPage > index) {
            rotation = '-rotate-y-180';
            zIndex = index;
        } else {
            rotation = 'rotate-y-0';
            zIndex = (totalPages - index) * 10;
        }
    } else {
        position = 'left-0 w-full h-[98%] top-[1%] origin-left';
        if (currentPage > index) {
            rotation = '-rotate-y-180';
            zIndex = index;
        } else {
            rotation = 'rotate-y-0';
            zIndex = (totalPages - index) * 10 + (currentPage === index ? 5 : 0);
        }
    }

    return (
        <div
            className={`absolute transition-all duration-1000 ease-book transform-style-3d ${position} ${rotation}`}
            style={{ zIndex }}
            onClick={onCoverClick}
        >
            <div className="absolute inset-0 backface-hidden bg-[#fdfbf7] rounded-lg md:rounded-r-md md:rounded-l-none shadow-[inset_0_0_40px_rgba(0,0,0,0.1)] border-r border-stone-200 overflow-hidden book-shadow">
                <PaperTexture />
                {front}
            </div>
            <div className="absolute inset-0 backface-hidden -rotate-y-180 bg-[#f0ebd8] rounded-lg shadow-[inset_0_0_40px_rgba(0,0,0,0.1)] overflow-hidden border-l border-stone-300">
                <PaperTexture />
                {back}
            </div>
        </div>
    );
};

// --- CONTENT COMPONENTS ---

const CoverPage = ({ isDesktop, t, settings, isAdmin, onOpenSettings }) => (
    <div className="h-full w-full flex flex-col items-center justify-between bg-[#581c1c] relative overflow-hidden rounded-r-md shadow-2xl py-12 md:py-16"
        style={{ boxShadow: '10px 10px 30px rgba(0,0,0,0.6), inset 2px 0 5px rgba(255,255,255,0.1)' }}>

        <div className="absolute inset-0 opacity-60 mix-blend-overlay" style={{ backgroundImage: `url('https://www.transparenttextures.com/patterns/leather.png')` }}></div>
        <div className="absolute left-0 top-0 bottom-0 w-3 bg-gradient-to-r from-black/40 to-transparent z-20"></div>
        <div className="absolute left-3 top-0 bottom-0 w-[1px] bg-white/10 z-20"></div>
        <div className="absolute inset-4 border-2 border-dashed border-[#d4af37]/40 rounded-lg pointer-events-none z-10"></div>

        <div className="flex-1"></div>

        <div className="relative z-10 flex flex-col items-center w-full px-6 font-serif-thai">

            <div
                className={`relative mb-10 transform transition-transform hover:scale-105 duration-300 ${isAdmin ? 'cursor-pointer group' : ''}`}
                onClick={(e) => {
                    if (isAdmin) {
                        e.stopPropagation();
                        onOpenSettings();
                    }
                }}
            >
                {settings.logo ? (
                    <img src={settings.logo} alt="Logo" className="w-32 h-32 md:w-40 md:h-40 object-contain drop-shadow-2xl filter sepia-[0.2] contrast-125" />
                ) : (
                    <div className="p-5 border-[3px] border-double border-[#d4af37] rounded-full bg-[#3e1212] shadow-[0_4px_10px_rgba(0,0,0,0.5)]">
                        <ChefHat size={80} className="text-[#d4af37] drop-shadow-md" />
                    </div>
                )}

                {isAdmin && (
                    <div className="absolute -top-2 -right-2 bg-white text-stone-800 p-2 rounded-full shadow-lg border border-stone-200 opacity-0 group-hover:opacity-100 transition-opacity">
                        <Edit3 size={16} />
                    </div>
                )}
            </div>

            <div className="flex flex-col items-center mt-4">
                <h1 className="text-5xl md:text-7xl font-serif font-bold tracking-[0.15em] mb-4 text-center uppercase leading-tight"
                    style={{
                        background: 'linear-gradient(to bottom, #cfc09f 10%, #c5a059 40%, #cfc09f 60%, #ffecb3 80%)',
                        WebkitBackgroundClip: 'text',
                        WebkitTextFillColor: 'transparent',
                        textShadow: '2px 2px 4px rgba(0,0,0,0.6)',
                        filter: 'drop-shadow(0 2px 2px rgba(0,0,0,0.3))'
                    }}
                >
                    {settings.name || t.coverTitle}
                </h1>

                <div className="w-24 h-1 bg-gradient-to-r from-transparent via-[#d4af37] to-transparent mb-6 opacity-80"></div>

                <p className="font-serif italic text-xl md:text-2xl text-[#f1dca7] text-center tracking-widest font-light"
                    style={{ textShadow: '0 2px 4px rgba(0,0,0,0.8)' }}>
                    {settings.subtitle || t.coverSubtitle}
                </p>
            </div>
        </div>

        <div className="relative z-10 flex flex-col items-center justify-end flex-1 w-full pb-8">
            <div className="px-10 py-3 rounded shadow-[0_10px_20px_rgba(0,0,0,0.5)] transform -rotate-1 relative overflow-hidden border border-[#5c4015]"
                style={{
                    background: 'linear-gradient(135deg, #bf953f 0%, #fcf6ba 25%, #b38728 50%, #fbf5b7 75%, #aa771c 100%)',
                }}
            >
                <div className="absolute top-1.5 left-1.5 w-1.5 h-1.5 rounded-full bg-[#3e2723] shadow-[inset_0_1px_1px_rgba(255,255,255,0.3)]"></div>
                <div className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-[#3e2723] shadow-[inset_0_1px_1px_rgba(255,255,255,0.3)]"></div>
                <div className="absolute bottom-1.5 left-1.5 w-1.5 h-1.5 rounded-full bg-[#3e2723] shadow-[inset_0_1px_1px_rgba(255,255,255,0.3)]"></div>
                <div className="absolute bottom-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-[#3e2723] shadow-[inset_0_1px_1px_rgba(255,255,255,0.3)]"></div>

                <div className="flex flex-col items-center">
                    <span className="text-[10px] uppercase tracking-[0.3em] mb-1 text-[#3e2723] font-extrabold opacity-70">{t.reservedFor}</span>
                    <span className="text-3xl font-serif font-black text-[#251515] tracking-widest leading-none" style={{ textShadow: '0 1px 0 rgba(255,255,255,0.4)' }}>TABLE 5</span>
                </div>
            </div>

            <div className="mt-12 animate-pulse text-xs uppercase tracking-[0.4em] text-[#d4af37] font-bold opacity-70">
                {isDesktop ? t.tapToOpen : t.swipeToOpen}
            </div>
        </div>
    </div>
);

const IntroPage = ({ t }) => (
    <div className="h-full flex flex-col items-center justify-center p-8 text-center bg-[#f0ebd8] font-serif-thai">
        <h3 className="text-4xl font-serif text-red-900 italic mb-6">{t.welcomeTitle}</h3>
        <p className="text-stone-600 font-serif leading-loose italic text-lg max-w-xs">{t.welcomeMsg}</p>
    </div>
);

const MenuPage = ({ title, items, pageNum, isAdmin, onAction, onSelect, onClose, isRightPage, t }) => (
    <div className="h-full flex flex-col relative font-serif-thai">
        {/* Swipe Handle Header */}
        <div className="md:hidden h-8 w-full flex justify-center items-center shrink-0 z-20 cursor-pointer" onClick={onClose}>
            <div className="w-12 h-1.5 bg-stone-300 rounded-full mt-2" />
        </div>

        {/* Desktop Header */}
        <div className="hidden md:flex items-center gap-4 py-6 px-8">
            <div className="h-px flex-1 bg-stone-300"></div>
            <h2 className="text-3xl font-serif text-red-900 whitespace-nowrap">{title}</h2>
            <div className="h-px flex-1 bg-stone-300"></div>
        </div>

        {/* Mobile Title */}
        <div className="md:hidden px-4 pb-2 text-center">
            <h2 className="text-2xl font-serif text-red-900">{title}</h2>
        </div>

        {isAdmin && (
            <div className="bg-red-800 text-white text-xs py-1 px-4 flex justify-between items-center shadow-inner">
                <span>{t.adminMode}</span>
                <button onClick={() => onAction('add', {})} className="bg-white text-red-800 px-2 rounded-sm font-bold flex items-center gap-1"><Plus size={10} /> {t.addItem}</button>
            </div>
        )}
        <div className="flex-1 overflow-y-auto p-4 md:px-8 pb-20 md:pb-8 scrollbar-hide">
            <div className="grid grid-cols-1 gap-6">
                {items.map(item => (
                    <MenuItem key={item.id} item={item} isAdmin={isAdmin} onAction={onAction} onClick={(e) => !isAdmin && onSelect(item, e)} t={t} />
                ))}
            </div>
        </div>
        <div className={`absolute bottom-3 ${isRightPage ? 'right-6' : 'left-6'} text-stone-400 font-serif italic text-sm hidden md:block`}>- {pageNum} -</div>
    </div>
);

const MenuItem = ({ item, isAdmin, onAction, onClick, t }) => {
    const [editing, setEditing] = useState(false);
    const [form, setForm] = useState({ ...item });
    const handleSave = () => { onAction('update', { id: item.id, updates: { ...form, price: parseInt(form.price) } }); setEditing(false); };

    if (editing) return (
        <div className="bg-white p-2 rounded shadow border border-yellow-300 space-y-2 text-sm font-sans">
            <input className="w-full border p-1 rounded" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder={t.name} />
            <textarea className="w-full border p-1 rounded" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} placeholder={t.desc} />
            <div className="flex gap-2">
                <input className="w-20 border p-1 rounded" type="number" value={form.price} onChange={e => setForm({ ...form, price: e.target.value })} placeholder={t.price} />
                <button onClick={handleSave} className="bg-green-600 text-white px-2 rounded"><Check size={14} /></button>
                <button onClick={() => setEditing(false)} className="bg-stone-400 text-white px-2 rounded"><X size={14} /></button>
            </div>
        </div>
    );

    return (
        <div onClick={onClick} className="flex gap-4 p-3 rounded-2xl hover:bg-stone-50 transition-all cursor-pointer group relative items-start">
            <div className="w-28 h-28 shrink-0 rounded-2xl overflow-hidden shadow-[0_8px_16px_rgba(0,0,0,0.15)] relative bg-stone-200 border border-white">
                <img src={item.image} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />

                {/* Pairing Icon for Steak */}
                {item.name.includes('Ribeye') && (
                    <div className="absolute bottom-2 right-2 bg-red-900/90 text-white p-1.5 rounded-full shadow-lg border border-white/20 z-10 animate-bounce-slow">
                        <Wine size={14} />
                    </div>
                )}

                {item.isSignature && (
                    <div className="absolute top-0 right-2 w-8 h-10 bg-red-800 text-white flex items-center justify-center rounded-b-full shadow-md z-10 border-x border-b border-red-900">
                        <Award size={18} className="text-[#d4af37]" />
                    </div>
                )}
            </div>
            <div className="flex-1 min-w-0 pt-1">
                <h3 className="font-serif font-bold text-xl text-stone-800 leading-tight group-hover:text-red-900 transition-colors font-serif-thai">{item.name}</h3>
                <p className="text-sm text-stone-500 line-clamp-2 mt-2 leading-relaxed font-serif-thai italic">{item.description}</p>
                <div className="mt-3 flex justify-between items-end border-b border-dashed border-stone-200 pb-2">
                    <span className="font-serif font-bold text-xl text-[#c2410c] tracking-wide">฿{item.price}</span>
                    {isAdmin ? (
                        <div className="flex gap-2">
                            <button onClick={(e) => { e.stopPropagation(); setEditing(true); }} className="p-1.5 bg-stone-200 rounded hover:bg-stone-300"><Edit3 size={14} /></button>
                            <button onClick={(e) => { e.stopPropagation(); onAction('delete', item); }} className="p-1.5 bg-red-100 text-red-600 rounded hover:bg-red-200"><Trash2 size={14} /></button>
                        </div>
                    ) : (
                        <button
                            className={`w-8 h-8 rounded-full flex items-center justify-center shadow-sm transition-all
                ${item.isSignature
                                    ? 'bg-[#d4af37] text-white border border-[#d4af37] hover:bg-[#b5952f] hover:scale-110 shadow-md'
                                    : 'bg-white border border-stone-200 text-red-800 group-hover:bg-red-800 group-hover:text-white'
                                }`}
                        >
                            <Plus size={18} />
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
};

// --- BUYING MODE DRAWER (MAGIC MOTION & SWIPE & AI PAIRING) ---

const ItemDrawer = ({ item, onClose, onAdd, t, originRect, lang }) => {
    const [opts, setOpts] = useState({ size: item.options?.size?.[1], toppings: [] });
    const [isAnimating, setIsAnimating] = useState(true);
    const [swipeY, setSwipeY] = useState(0);
    const [pairing, setPairing] = useState(null);
    const [loadingPairing, setLoadingPairing] = useState(false);

    const startY = useRef(0);
    const currentY = useRef(0);

    // --- Magic Motion Effect ---
    const [imgStyle, setImgStyle] = useState({});

    useEffect(() => {
        if (originRect) {
            setImgStyle({
                position: 'fixed',
                top: originRect.top,
                left: originRect.left,
                width: originRect.width,
                height: originRect.height,
                zIndex: 100,
                borderRadius: '1rem',
                transition: 'none'
            });

            requestAnimationFrame(() => {
                setImgStyle({
                    position: 'fixed',
                    top: '15%',
                    left: '0',
                    width: '100%',
                    height: '34vh',
                    zIndex: 100,
                    borderRadius: '2rem 2rem 0 0',
                    transition: 'all 0.5s cubic-bezier(0.16, 1, 0.3, 1)',
                });
            });

            const timer = setTimeout(() => {
                setIsAnimating(false);
            }, 500);
            return () => clearTimeout(timer);
        } else {
            setIsAnimating(false);
        }
    }, [originRect]);

    const toggleTopping = (topping) => {
        setOpts(prev => {
            const current = prev.toppings || [];
            if (current.includes(topping)) return { ...prev, toppings: current.filter(t => t !== topping) };
            else return { ...prev, toppings: [...current, topping] };
        });
    };

    // --- AI Pairing Logic ---
    const handleGetPairing = async () => {
        setLoadingPairing(true);
        const systemPrompt = `You are an expert Sommelier. Suggest ONE specific wine or non-alcoholic drink pairing for the dish "${item.name}". 
    Language: ${lang === 'th' ? 'Thai' : 'English'}.
    Format: "Drink Name - Short Reason (1 sentence)".
    Example: "Chianti Classico - The acidity cuts through the tomato sauce beautifully."`;

        const result = await callGemini(`Pairing for ${item.name}`, systemPrompt);
        setPairing(result);
        setLoadingPairing(false);
    };

    // --- Swipe Down Logic ---
    const handleTouchStart = (e) => {
        startY.current = e.touches[0].clientY;
    };

    const handleTouchMove = (e) => {
        const deltaY = e.touches[0].clientY - startY.current;
        if (deltaY > 0) {
            currentY.current = deltaY;
            setSwipeY(deltaY);
        }
    };

    const handleTouchEnd = () => {
        if (currentY.current > 100) {
            onClose();
        } else {
            setSwipeY(0);
        }
        currentY.current = 0;
    };

    return (
        <div className="fixed inset-0 z-[70] flex items-end justify-center h-full font-serif-thai">

            <div
                className="absolute inset-0 bg-black/40 backdrop-blur-md transition-opacity duration-500"
                onClick={onClose}
                style={{ opacity: isAnimating ? 0 : 1 }}
            />

            {isAnimating && originRect && (
                <img
                    src={item.image}
                    className="object-cover shadow-2xl"
                    style={imgStyle}
                />
            )}

            <div
                className={`relative w-full md:max-w-md h-[85%] bg-[#fdfbf7] rounded-t-[2rem] shadow-2xl flex flex-col overflow-hidden transition-transform duration-300 ease-out`}
                style={{
                    opacity: isAnimating ? 0 : 1,
                    transform: `translateY(${swipeY}px)`
                }}
            >

                {/* Swipe Handle Area (Replaces Close Button) */}
                <div
                    className="absolute top-0 left-0 w-full z-30 pt-3 pb-6 bg-gradient-to-b from-black/60 to-transparent cursor-grab active:cursor-grabbing flex justify-center"
                    onTouchStart={handleTouchStart}
                    onTouchMove={handleTouchMove}
                    onTouchEnd={handleTouchEnd}
                    onClick={onClose}
                >
                    <div className="w-16 h-1.5 bg-white/90 rounded-full shadow-sm" />
                </div>

                {/* Hero Image */}
                <div
                    className="h-[40%] w-full shrink-0 relative bg-stone-200"
                    onTouchStart={handleTouchStart}
                    onTouchMove={handleTouchMove}
                    onTouchEnd={handleTouchEnd}
                >
                    <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                    {item.isSignature && (
                        <div className="absolute bottom-4 left-4 bg-red-800 text-white text-xs font-bold px-3 py-1 rounded-sm shadow-lg border border-white/20 flex items-center gap-1">
                            <Award size={12} className="text-[#d4af37]" /> {t.chefsChoice}
                        </div>
                    )}
                </div>

                {/* Content */}
                <div className="flex-1 overflow-y-auto px-6 py-6 bg-[#fdfbf7]">
                    <div className="flex justify-between items-start mb-2 gap-4">
                        <h2 className="text-3xl font-serif font-bold text-stone-800 leading-tight">{item.name}</h2>
                        <span className="text-3xl font-mono font-bold text-[#c2410c] whitespace-nowrap">฿{item.price}</span>
                    </div>

                    <p className="text-stone-600 text-sm leading-relaxed mb-6 border-b border-stone-200 pb-6 font-serif-thai">
                        {item.description}
                    </p>

                    {/* AI Pairing Section */}
                    <div className="mb-8">
                        {!pairing ? (
                            <button
                                onClick={handleGetPairing}
                                disabled={loadingPairing}
                                className="flex items-center gap-2 text-sm font-bold text-red-800 hover:text-red-600 transition-colors bg-red-50 px-3 py-2 rounded-lg w-full justify-center border border-red-100"
                            >
                                {loadingPairing ? <Loader className="animate-spin" size={16} /> : <Wine size={16} />}
                                {loadingPairing ? t.pairingLoading : t.askPairing}
                            </button>
                        ) : (
                            <div className="bg-white border border-stone-200 p-4 rounded-xl text-sm shadow-sm animate-slide-up flex gap-3 items-start">
                                <div className="p-2 bg-red-50 rounded-full text-red-800"><Wine size={18} /></div>
                                <div>
                                    <div className="text-xs font-bold text-stone-400 uppercase mb-1">{t.pairingLabel}</div>
                                    <p className="text-stone-800 font-serif italic">"{pairing}"</p>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Options Section */}
                    <div className="space-y-8 pb-4">
                        {item.options?.size && (
                            <div>
                                <label className="text-xs font-bold text-stone-400 uppercase tracking-wider block mb-3">{t.size}</label>
                                <div className="flex gap-3">
                                    {item.options.size.map(s => (
                                        <button
                                            key={s}
                                            onClick={() => setOpts({ ...opts, size: s })}
                                            className={`flex-1 py-3 border rounded-lg text-sm font-bold transition-all ${opts.size === s
                                                    ? 'border-red-800 bg-red-800 text-white shadow-md'
                                                    : 'border-stone-300 bg-white text-stone-600'
                                                }`}
                                        >
                                            {s}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        )}

                        {item.options?.toppings && (
                            <div>
                                <label className="text-xs font-bold text-stone-400 uppercase tracking-wider block mb-3">{t.toppings}</label>
                                <div className="flex flex-wrap gap-2">
                                    {item.options.toppings.map(topping => {
                                        const isSelected = opts.toppings.includes(topping);
                                        return (
                                            <button
                                                key={topping}
                                                onClick={() => toggleTopping(topping)}
                                                className={`px-4 py-2 border rounded-full text-sm font-medium transition-colors ${isSelected ? 'bg-stone-800 text-white border-stone-800' : 'bg-white border-stone-300 text-stone-600'
                                                    }`}
                                            >
                                                {isSelected ? '✓ ' : '+ '}{topping}
                                            </button>
                                        )
                                    })}
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                {/* Bottom Action */}
                <div className="p-6 bg-white border-t border-stone-200 shadow-[0_-10px_40px_rgba(0,0,0,0.05)] shrink-0 z-10 pb-safe">
                    <button
                        onClick={() => { onAdd(item, opts); onClose(); }}
                        className="w-full py-4 bg-[#c2410c] text-white font-bold text-lg rounded-xl shadow-lg active:scale-[0.98] transition-all flex items-center justify-center gap-3 hover:bg-[#9a3412]"
                    >
                        <ShoppingCart size={24} />
                        <span>{t.addToOrder}</span>
                        <span className="bg-black/10 px-2 py-0.5 rounded text-sm">฿{item.price}</span>
                    </button>
                </div>

            </div>
        </div>
    );
};

const SettingsModal = ({ onClose, currentSettings, onUpdate, t }) => {
    const [form, setForm] = useState(currentSettings);
    const [saving, setSaving] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        const success = await onUpdate(form);
        if (success) onClose();
        setSaving(false);
    };

    return (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/70 backdrop-blur p-4 font-serif-thai">
            <div className="bg-white rounded-xl p-6 w-full max-w-sm shadow-2xl relative max-h-[90vh] overflow-y-auto">
                <button onClick={onClose} className="absolute top-4 right-4 text-stone-400 hover:text-red-500"><X /></button>
                <h2 className="text-xl font-bold mb-4 font-serif text-red-800 border-b pb-2 flex items-center gap-2">
                    <Settings size={20} /> {t.settings}
                </h2>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div onTouchStart={e => e.stopPropagation()} onTouchMove={e => e.stopPropagation()}>
                        <label className="block text-xs font-bold uppercase text-stone-500 mb-1">{t.shopName}</label>
                        <input className="w-full border p-2 rounded" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
                    </div>

                    <div onTouchStart={e => e.stopPropagation()} onTouchMove={e => e.stopPropagation()}>
                        <label className="block text-xs font-bold uppercase text-stone-500 mb-1">{t.subtitle}</label>
                        <input className="w-full border p-2 rounded" value={form.subtitle} onChange={e => setForm({ ...form, subtitle: e.target.value })} />
                    </div>

                    <div onTouchStart={e => e.stopPropagation()} onTouchMove={e => e.stopPropagation()}>
                        <label className="block text-xs font-bold uppercase text-stone-500 mb-1">{t.logoUrl}</label>
                        <div className="flex gap-2 items-center">
                            <input className="w-full border p-2 rounded text-sm" value={form.logo} onChange={e => setForm({ ...form, logo: e.target.value })} placeholder="https://..." />
                            {form.logo && <img src={form.logo} className="w-8 h-8 rounded border object-cover" />}
                        </div>
                        <p className="text-[10px] text-stone-400 mt-1">{t.defaultLogo}</p>
                    </div>

                    <div onTouchStart={e => e.stopPropagation()} onTouchMove={e => e.stopPropagation()}>
                        <label className="block text-xs font-bold uppercase text-stone-500 mb-1">{t.bgUrl}</label>
                        <div className="flex gap-2 items-center">
                            <input className="w-full border p-2 rounded text-sm" value={form.background} onChange={e => setForm({ ...form, background: e.target.value })} placeholder="https://..." />
                            <ImageIcon size={20} className="text-stone-300" />
                        </div>
                    </div>

                    <div className="flex gap-2 pt-2">
                        <button type="button" onClick={() => setForm(DEFAULT_SETTINGS)} className="flex-1 bg-stone-200 text-stone-600 py-3 rounded-lg font-bold hover:bg-stone-300 transition-colors flex items-center justify-center gap-2">
                            <RefreshCcw size={16} /> {t.reset}
                        </button>
                        <button type="submit" disabled={saving} className="flex-[2] bg-red-800 text-white py-3 rounded-lg font-bold hover:bg-red-700 transition-colors shadow-md flex items-center justify-center">
                            {saving ? <Loader className="animate-spin mr-2" size={16} /> : null}
                            {saving ? t.saving : t.update}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

const CartDrawer = ({ cart, onClose, onRemove, total, t }) => (
    <div className="fixed inset-0 z-[70] flex justify-end pointer-events-none font-serif-thai">
        <div className="absolute inset-0 bg-black/50 pointer-events-auto" onClick={onClose} />
        <div className="w-full md:max-w-sm bg-[#fcfaf5] h-full shadow-2xl pointer-events-auto flex flex-col p-6 border-l border-white/20">
            <div className="flex justify-between items-center mb-6 border-b pb-4">
                <h2 className="text-2xl font-serif text-stone-800">{t.yourTable}</h2>
                <button onClick={onClose}><X className="text-stone-400 hover:text-red-800" /></button>
            </div>
            <div className="flex-1 overflow-y-auto space-y-4">
                {cart.length === 0 ? <p className="text-center text-stone-400 mt-10">{t.cartEmpty}</p> : cart.map(i => (
                    <div key={i.cartId} className="flex gap-3 bg-white p-3 rounded-lg shadow-sm">
                        <img src={i.image} className="w-16 h-16 rounded object-cover grayscale opacity-80" />
                        <div className="flex-1">
                            <div className="flex justify-between"><span className="font-serif font-bold text-sm">{i.name}</span><span className="font-mono font-bold text-red-800">฿{i.price}</span></div>
                            <div className="text-xs text-stone-400 mt-1">{i.selectedOptions?.size && `${t.size}: ${i.selectedOptions.size}`}</div>
                            <div className="flex justify-end mt-1"><button onClick={() => onRemove(i.cartId)} className="text-stone-300 hover:text-red-500"><Trash2 size={14} /></button></div>
                        </div>
                    </div>
                ))}
            </div>
            <div className="border-t pt-4 mt-2">
                <div className="flex justify-between mb-4"><span className="text-stone-500 uppercase text-xs">{t.total}</span><span className="text-3xl font-serif font-bold">฿{total}</span></div>
                <button className="w-full py-4 bg-green-800 text-white font-bold rounded-xl shadow-lg active:scale-95 transition-transform">{t.confirmOrder}</button>
            </div>
        </div>
    </div>
);

const AddItemModal = ({ onClose, onAdd, t, lang }) => {
    const [f, setF] = useState({ name: '', price: '', category: 'Pizza', image: '', description: '', isSignature: false });
    const [isGenerating, setIsGenerating] = useState(false);

    const handleMagicDesc = async () => {
        if (!f.name || !f.category) return;
        setIsGenerating(true);
        const systemPrompt = `You are a creative Italian Chef. Write a short, appetizing, 1-sentence description for a menu item named '${f.name}' in the category '${f.category}'. Language: ${lang === 'th' ? 'Thai' : 'English'}. No quotes.`;
        const desc = await callGemini(`Describe ${f.name}`, systemPrompt);
        setF(prev => ({ ...prev, description: desc }));
        setIsGenerating(false);
    };

    return (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/70 backdrop-blur p-4 font-serif-thai">
            <div className="bg-white rounded-xl p-6 w-full max-w-sm shadow-2xl relative">
                <button onClick={onClose} className="absolute top-4 right-4"><X /></button>
                <h2 className="text-xl font-bold mb-4">{t.addItem}</h2>
                <form onSubmit={(e) => { e.preventDefault(); onAdd(f); }} className="space-y-3">
                    <input required placeholder={t.name} className="w-full border p-2 rounded" onChange={e => setF({ ...f, name: e.target.value })} />
                    <input required type="number" placeholder={t.price} className="w-full border p-2 rounded" onChange={e => setF({ ...f, price: e.target.value })} />
                    <select className="w-full border p-2 rounded" onChange={e => setF({ ...f, category: e.target.value })}><option>Pizza</option><option>Pasta</option><option>Main</option><option>Dessert</option></select>
                    <div className="relative">
                        <textarea className="w-full border p-2 rounded pr-8" placeholder={t.desc} value={f.description} onChange={e => setF({ ...f, description: e.target.value })} />
                        <button type="button" onClick={handleMagicDesc} disabled={isGenerating || !f.name} className="absolute top-2 right-2 text-yellow-500 hover:scale-110 transition-transform" title={t.generateDesc}>
                            {isGenerating ? <Loader className="animate-spin" size={16} /> : <Sparkles size={16} />}
                        </button>
                    </div>
                    <input placeholder="Image URL (Optional)" className="w-full border p-2 rounded" onChange={e => setF({ ...f, image: e.target.value })} />
                    <label className="flex items-center gap-2"><input type="checkbox" onChange={e => setF({ ...f, isSignature: e.target.checked })} /> <span className="text-sm">{t.chefsChoice}?</span></label>
                    <button className="w-full bg-red-800 text-white py-3 rounded-lg font-bold">{t.save}</button>
                </form>
            </div>
        </div>
    );
};