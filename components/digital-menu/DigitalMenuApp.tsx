'use client';

import React, { useState, useEffect } from 'react';
import { ShoppingCart, Edit3, Settings, ChevronLeft, ChevronRight, Sparkles, Loader } from 'lucide-react';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { TRANSLATIONS } from './translations';
import { DEFAULT_SETTINGS } from './constants';
import { MenuItemType, SettingsType } from './types';
import { WoodBackground, BookSheet } from './BookFlip';
import { CoverPage, IntroPage, MenuPage } from './MenuPages';
import { ItemDrawer, CartDrawer, AddItemModal, SettingsModal, ChatBot } from './InteractionComponents';
import { getMenuItems, getSettings, addMenuItem, updateMenuItem, deleteMenuItem, updateSettings } from '@/lib/actions';

export default function DigitalMenuApp() {
    const [menuItems, setMenuItems] = useState<MenuItemType[]>([]);
    const [loading, setLoading] = useState(true);
    const [cart, setCart] = useState<any[]>([]);
    const [lang, setLang] = useState<'th' | 'en'>('th');

    // Settings State
    const [shopSettings, setShopSettings] = useState<SettingsType>(DEFAULT_SETTINGS);

    // Page State
    const [currentPage, setCurrentPage] = useState(0);
    const totalPages = 4;

    const [isAdmin, setIsAdmin] = useState(false);
    const [selectedItem, setSelectedItem] = useState<MenuItemType | null>(null);
    const [originRect, setOriginRect] = useState<DOMRect | null>(null);
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [showAddModal, setShowAddModal] = useState(false);
    const [showSettingsModal, setShowSettingsModal] = useState(false);
    const [isChatOpen, setIsChatOpen] = useState(false);

    const isDesktop = useMediaQuery('(min-width: 768px)');

    // Main Swipe Logic (Page Turn)
    const [touchStart, setTouchStart] = useState<number | null>(null);
    const [touchEnd, setTouchEnd] = useState<number | null>(null);

    const t = TRANSLATIONS[lang];

    // --- Data Loading ---
    useEffect(() => {
        const loadData = async () => {
            try {
                const [items, settings] = await Promise.all([
                    getMenuItems(),
                    getSettings()
                ]);
                setMenuItems(items);
                if (settings) setShopSettings(settings);
            } catch (error) {
                console.error("Failed to load data", error);
            } finally {
                setLoading(false);
            }
        };
        loadData();
    }, []);

    // --- Handlers ---
    const handleItemAction = async (action: string, payload: any) => {
        if (action === 'add') {
            const newItem = await addMenuItem(payload);
            setMenuItems(prev => [...prev, newItem]);
            setShowAddModal(false);
        }
        if (action === 'update') {
            await updateMenuItem(payload.id, payload.updates);
            setMenuItems(prev => prev.map(i => i.id === payload.id ? { ...i, ...payload.updates } : i));
        }
        if (action === 'delete') {
            if (confirm(t.delete + '?')) {
                await deleteMenuItem(payload);
                setMenuItems(prev => prev.filter(i => i.id !== payload));
            }
        }
    };

    const handleSettingsUpdate = async (newSettings: SettingsType) => {
        try {
            await updateSettings(newSettings);
            setShopSettings(newSettings);
            return true;
        } catch (e) {
            console.error("Error updating settings:", e);
            return false;
        }
    };

    const cartActions = {
        add: (item: MenuItemType, opts: any) => {
            setCart(p => [...p, { ...item, cartId: Date.now(), selectedOptions: opts }]);
            setSelectedItem(null);
            setOriginRect(null);
        },
        remove: (id: number) => setCart(p => p.filter(i => i.cartId !== id))
    };

    const toggleLanguage = () => {
        setLang(prev => prev === 'th' ? 'en' : 'th');
    };

    const changePage = (dir: 'next' | 'prev') => {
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

    const onTouchStart = (e: React.TouchEvent) => { setTouchEnd(null); setTouchStart(e.targetTouches[0].clientX); };
    const onTouchMove = (e: React.TouchEvent) => setTouchEnd(e.targetTouches[0].clientX);
    const onTouchEnd = () => {
        if (!touchStart || !touchEnd) return;
        const dist = touchStart - touchEnd;
        if (dist > 50) changePage('next');
        if (dist < -50) changePage('prev');
    };

    const handleSelectItem = (item: MenuItemType, e: React.MouseEvent) => {
        const imgElement = (e.currentTarget as HTMLElement).querySelector('img');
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

            {/* --- IMPORT FONT & STYLES --- */}
            <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Noto+Serif+Thai:wght@400;700&family=Playfair+Display:ital,wght@0,400;0,700;1,400&display=swap');
        .font-serif-thai { font-family: 'Noto Serif Thai', 'Playfair Display', serif; }
        .text-shadow-sm { text-shadow: 0 1px 2px rgba(0,0,0,0.5); }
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
        .magic-image-transition { transition: all 0.5s cubic-bezier(0.16, 1, 0.3, 1); }
        @keyframes bounce-slow {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-5px); }
        }
        .animate-bounce-slow { animation: bounce-slow 3s infinite; }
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
                            onFlip={() => changePage('next')}
                        />
                    }
                    back={<IntroPage t={t} />}
                    onCoverClick={() => currentPage === 0 && changePage('next')}
                />

                <BookSheet
                    index={1} totalPages={totalPages} currentPage={currentPage} isDesktop={isDesktop}
                    front={<MenuPage title={t.signature} items={sigItems} pageNum={1} isAdmin={isAdmin} onAction={handleItemAction} onSelect={handleSelectItem} onClose={() => setCurrentPage(0)} t={t} />}
                    back={<div className="w-full h-full bg-[#f6f3ea] relative"><div className="absolute inset-0 mix-blend-multiply opacity-60 pointer-events-none" style={{ backgroundImage: `url("https://www.transparenttextures.com/patterns/cream-paper.png")`, backgroundSize: '300px' }}></div></div>}
                />

                <BookSheet
                    index={2} totalPages={totalPages} currentPage={currentPage} isDesktop={isDesktop}
                    front={<MenuPage title={t.pizzaStation} items={pizzaItems} pageNum={2} isAdmin={isAdmin} onAction={handleItemAction} onSelect={handleSelectItem} onClose={() => setCurrentPage(0)} isRightPage={true} t={t} />}
                    back={<div className="w-full h-full bg-[#f6f3ea] relative"><div className="absolute inset-0 mix-blend-multiply opacity-60 pointer-events-none" style={{ backgroundImage: `url("https://www.transparenttextures.com/patterns/cream-paper.png")`, backgroundSize: '300px' }}></div></div>}
                />

                <BookSheet
                    index={3} totalPages={totalPages} currentPage={currentPage} isDesktop={isDesktop}
                    front={<MenuPage title={t.pastaMain} items={mainItems} pageNum={3} isAdmin={isAdmin} onAction={handleItemAction} onSelect={handleSelectItem} onClose={() => setCurrentPage(0)} t={t} />}
                    back={<div className="w-full h-full bg-[#f6f3ea] relative"><div className="absolute inset-0 mix-blend-multiply opacity-60 pointer-events-none" style={{ backgroundImage: `url("https://www.transparenttextures.com/patterns/cream-paper.png")`, backgroundSize: '300px' }}></div></div>}
                />

                <BookSheet
                    index={4} totalPages={totalPages} currentPage={currentPage} isDesktop={isDesktop}
                    front={<MenuPage title={t.dessert} items={dessertItems} pageNum={4} isAdmin={isAdmin} onAction={handleItemAction} onSelect={handleSelectItem} onClose={() => setCurrentPage(0)} isRightPage={true} t={t} />}
                    back={<div className="w-full h-full bg-[#f6f3ea] relative"><div className="absolute inset-0 mix-blend-multiply opacity-60 pointer-events-none" style={{ backgroundImage: `url("https://www.transparenttextures.com/patterns/cream-paper.png")`, backgroundSize: '300px' }}></div></div>}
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
        </div>
    );
}
