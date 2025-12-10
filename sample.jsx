import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence, useMotionValue, useTransform, useSpring } from 'framer-motion';
import { ShoppingBag, X, ChefHat, Info, Plus, Minus, ChevronRight, ChevronLeft, Pizza } from 'lucide-react';

// --- Font Configuration & Global Styles ---
const FontStyles = () => (
    <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Bodoni+Moda:opsz,wght@6..96,400;600;800&family=Inter:wght@300;400;500;600&display=swap');
    
    .font-serif-display { font-family: 'Bodoni Moda', serif; }
    .font-sans-modern { font-family: 'Inter', sans-serif; }
    
    .no-scrollbar::-webkit-scrollbar { display: none; }
    .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
  `}</style>
);

// --- Constants ---
// TODO: Replace this URL with the actual URL of your uploaded logo image
const LOGO_URL = "https://images.unsplash.com/photo-1513104890138-7c749659a591?q=80&w=300&auto=format&fit=crop";
const SHOP_NAME = "PizzaHouse169";
const TABLE_NUMBER = "09"; // Mock table number

// --- Mock Data ---
const MENU_DATA = [
    {
        id: 'page-1',
        category: 'Antipasti & Starters',
        description: 'A selection of traditional Italian starters.',
        image_url: 'https://images.unsplash.com/photo-1541529086526-db283c563270?q=80&w=1000&auto=format&fit=crop',
        hotspots: [
            {
                id: 'item-101',
                name: 'Bruschetta al Pomodoro',
                price: 240,
                description: 'Toasted artisan bread topped with fresh basil, vine-ripened tomatoes, and extra virgin olive oil.',
                x: 35,
                y: 60,
            },
            {
                id: 'item-102',
                name: 'Prosciutto e Melone',
                price: 320,
                description: 'Thinly sliced Parma ham paired with sweet cantaloupe melon.',
                x: 75,
                y: 40,
            }
        ]
    },
    {
        id: 'page-2',
        category: 'Signature Pasta',
        description: 'Handmade pasta crafted daily in our kitchen.',
        image_url: 'https://images.unsplash.com/photo-1626844131082-256783844137?q=80&w=1000&auto=format&fit=crop',
        hotspots: [
            {
                id: 'item-201',
                name: 'Truffle Carbonara',
                price: 450,
                description: 'Authentic Roman style with guanciale, pecorino romano, egg yolk, and fresh black truffle shavings.',
                x: 50,
                y: 55,
            },
            {
                id: 'item-202',
                name: 'Chianti Red Wine',
                price: 290,
                description: 'Glass of Chianti Classico, perfect pairing for rich pasta dishes.',
                x: 85,
                y: 20,
            }
        ]
    },
    {
        id: 'page-3',
        category: 'Wood-Fired Pizza',
        description: 'Napoleonic style pizza with 48-hour fermented dough.',
        image_url: 'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?q=80&w=1000&auto=format&fit=crop',
        hotspots: [
            {
                id: 'item-301',
                name: 'Pizza Margherita',
                price: 380,
                description: 'San Marzano tomato sauce, fresh mozzarella di bufala, basil.',
                x: 45,
                y: 48,
            }
        ]
    }
];

// --- Components ---

// 1. Hotspot Button
const Hotspot = ({ x, y, onClick }) => {
    return (
        <motion.button
            className="absolute w-12 h-12 flex items-center justify-center z-20 group focus:outline-none"
            style={{ left: `${x}%`, top: `${y}%`, x: '-50%', y: '-50%' }}
            onClick={onClick}
            whileTap={{ scale: 0.9 }}
        >
            <motion.div
                className="absolute w-full h-full rounded-full bg-[#e67e22] opacity-40"
                animate={{ scale: [1, 1.8, 1], opacity: [0.4, 0, 0.4] }}
                transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
            />
            <div className="relative w-4 h-4 rounded-full bg-[#e67e22] border-2 border-white shadow-lg z-10 group-hover:scale-125 transition-transform duration-300" />
            <div className="absolute top-8 opacity-0 group-hover:opacity-100 transition-opacity bg-black/80 text-white text-[10px] px-2 py-1 rounded whitespace-nowrap backdrop-blur-sm pointer-events-none">
                View Dish
            </div>
        </motion.button>
    );
};

// 2. Product Sheet
const ProductSheet = ({ item, isOpen, onClose, onAddToCart }) => {
    if (!item) return null;

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40"
                    />
                    <motion.div
                        initial={{ y: "100%" }}
                        animate={{ y: 0 }}
                        exit={{ y: "100%" }}
                        transition={{ type: "spring", damping: 25, stiffness: 300 }}
                        className="fixed bottom-0 left-0 right-0 z-50 bg-[#1e293b] rounded-t-3xl border-t border-white/10 shadow-[0_-10px_40px_rgba(0,0,0,0.5)] max-w-md mx-auto"
                        drag="y"
                        dragConstraints={{ top: 0 }}
                        dragElastic={0.2}
                        onDragEnd={(_, info) => {
                            if (info.offset.y > 100) onClose();
                        }}
                    >
                        <div className="w-full flex justify-center pt-4 pb-2">
                            <div className="w-12 h-1.5 rounded-full bg-white/20" />
                        </div>
                        <div className="p-6 pb-10 text-white">
                            <div className="flex justify-between items-start mb-2">
                                <h3 className="text-3xl font-serif-display font-medium text-white tracking-tight leading-none">
                                    {item.name}
                                </h3>
                                <span className="text-xl font-sans-modern text-[#e67e22] font-semibold">
                                    ฿{item.price}
                                </span>
                            </div>
                            <p className="text-slate-400 font-sans-modern text-sm leading-relaxed mb-6">
                                {item.description}
                            </p>
                            <div className="flex gap-4">
                                <button
                                    onClick={onAddToCart}
                                    className="flex-1 bg-[#e67e22] text-white font-sans-modern font-medium py-4 rounded-xl active:scale-95 transition-transform shadow-lg shadow-orange-900/50 flex items-center justify-center gap-2"
                                >
                                    <ShoppingBag size={18} />
                                    Add to Order
                                </button>
                            </div>
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
};

// 3. Menu Card
const MenuCard = ({ data, isActive, onHotspotClick }) => {
    return (
        <div className="relative w-full h-full overflow-hidden rounded-[2rem] bg-slate-800 shadow-2xl border border-white/5 group">
            <div className="absolute inset-0">
                <img
                    src={data.image_url}
                    alt={data.category}
                    className="w-full h-full object-cover opacity-90 transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0f172a] via-transparent to-[#0f172a]/40" />
                <div className="absolute inset-0 bg-black/20" />
            </div>

            <div className="absolute top-0 left-0 w-full p-8 z-10">
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: isActive ? 1 : 0, y: isActive ? 0 : -20 }}
                    transition={{ delay: 0.2 }}
                >
                    <p className="text-[#e67e22] font-sans-modern text-xs font-bold tracking-widest uppercase mb-2">
                        Course {data.id.split('-')[1]}
                    </p>
                    <h2 className="text-5xl font-serif-display text-white mb-2 shadow-sm">
                        {data.category}
                    </h2>
                    <p className="text-slate-300 font-sans-modern text-sm max-w-[200px]">
                        {data.description}
                    </p>
                </motion.div>
            </div>

            <div className="absolute inset-0 z-20">
                {isActive && data.hotspots.map((item) => (
                    <Hotspot
                        key={item.id}
                        x={item.x}
                        y={item.y}
                        onClick={() => onHotspotClick(item)}
                    />
                ))}
            </div>

            <div className="absolute bottom-8 w-full text-center z-10 pointer-events-none">
                <motion.span
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 0.5 }}
                    className="text-white/60 text-xs font-sans-modern tracking-wider"
                >
                    TAP THE DOTS TO ORDER
                </motion.span>
            </div>
        </div>
    );
};

// 4. Cover Screen
const CoverScreen = ({ onEnter }) => {
    return (
        <motion.div
            className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-[#0f172a] text-center p-6"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0, y: -50 }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        >
            {/* Background Ambience */}
            <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
                <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-orange-500/10 rounded-full blur-[100px]" />
            </div>

            <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.2, duration: 0.8 }}
                className="relative z-10 flex flex-col items-center"
            >
                {/* Logo Container */}
                <div className="w-40 h-40 rounded-full bg-[#1e293b] border border-white/10 shadow-2xl flex items-center justify-center mb-8 overflow-hidden relative">
                    <img
                        src={LOGO_URL}
                        alt="PizzaHouse169 Logo"
                        className="w-full h-full object-cover opacity-90"
                    />
                    <div className="absolute inset-0 ring-1 ring-inset ring-white/10 rounded-full" />
                </div>

                <h1 className="text-5xl font-serif-display text-white mb-2 tracking-tight">
                    {SHOP_NAME}
                </h1>
                <p className="text-[#e67e22] font-sans-modern text-sm tracking-[0.3em] uppercase mb-12">
                    Authentic Italian Taste
                </p>

                <motion.button
                    onClick={onEnter}
                    whileTap={{ scale: 0.95 }}
                    className="group relative px-8 py-4 bg-white text-[#0f172a] rounded-full font-sans-modern font-bold tracking-wider overflow-hidden"
                >
                    <span className="relative z-10 flex items-center gap-2">
                        OPEN MENU <ChevronRight size={16} />
                    </span>
                    <div className="absolute inset-0 bg-[#e67e22] translate-y-[100%] group-hover:translate-y-0 transition-transform duration-300" />
                </motion.button>
            </motion.div>
        </motion.div>
    );
};

// --- Main App Container ---
export default function App() {
    const [showCover, setShowCover] = useState(true);
    const [activeIndex, setActiveIndex] = useState(0);
    const [selectedItem, setSelectedItem] = useState(null);
    const [cartCount, setCartCount] = useState(0);

    // Swipe Logic
    const x = useMotionValue(0);
    const width = typeof window !== 'undefined' ? window.innerWidth : 375;
    const SWIPE_THRESHOLD = width / 4;

    const handleDragEnd = (event, info) => {
        const offset = info.offset.x;
        const velocity = info.velocity.x;

        if (offset < -SWIPE_THRESHOLD || velocity < -500) {
            if (activeIndex < MENU_DATA.length - 1) {
                setActiveIndex(prev => prev + 1);
            }
        } else if (offset > SWIPE_THRESHOLD || velocity > 500) {
            if (activeIndex > 0) {
                setActiveIndex(prev => prev - 1);
            }
        }
    };

    const handleAddToCart = () => {
        setCartCount(prev => prev + 1);
        setSelectedItem(null);
    };

    return (
        <div className="relative w-full h-screen bg-[#0f172a] overflow-hidden flex flex-col items-center justify-center font-sans text-slate-200">
            <FontStyles />

            <AnimatePresence>
                {showCover && <CoverScreen onEnter={() => setShowCover(false)} />}
            </AnimatePresence>

            {/* Ambient Background Light */}
            <div className="absolute top-[-10%] left-1/2 -translate-x-1/2 w-[800px] h-[600px] bg-orange-500/10 rounded-full blur-[120px] pointer-events-none" />

            {/* Top Navigation Bar */}
            <motion.header
                className="absolute top-0 w-full max-w-md px-6 py-6 flex justify-between items-start z-30"
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: showCover ? 0 : 1, y: showCover ? -20 : 0 }}
                transition={{ delay: 0.5 }}
            >
                <div className="flex items-center gap-3">
                    {/* Close Button */}
                    <button
                        onClick={() => setShowCover(true)}
                        className="p-2 -ml-2 rounded-full hover:bg-white/10 text-white/80 hover:text-white transition-colors"
                        aria-label="Back to cover"
                    >
                        <X size={24} />
                    </button>

                    <div className="flex flex-col">
                        <span className="text-xs font-sans-modern tracking-[0.2em] text-[#e67e22] mb-1">{SHOP_NAME}</span>
                        <span className="text-xl font-serif-display text-white leading-none">Al Fresco Menu</span>
                    </div>
                </div>

                <div className="flex items-center gap-3">
                    {/* Table Number Badge */}
                    <div className="px-3 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/10 flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
                        <span className="text-xs font-sans-modern font-medium text-white tracking-wide">
                            TABLE {TABLE_NUMBER}
                        </span>
                    </div>

                    <div className="relative bg-white/5 p-3 rounded-full backdrop-blur-md border border-white/10">
                        <ShoppingBag size={20} className="text-white" />
                        {cartCount > 0 && (
                            <span className="absolute -top-1 -right-1 bg-[#e67e22] text-white text-[10px] font-bold w-5 h-5 flex items-center justify-center rounded-full shadow-lg">
                                {cartCount}
                            </span>
                        )}
                    </div>
                </div>
            </motion.header>

            {/* 3D Menu Card Carousel */}
            <motion.div
                className="relative w-full max-w-md h-[75vh] perspective-[1000px] flex items-center justify-center"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: showCover ? 0 : 1, scale: showCover ? 0.95 : 1 }}
                transition={{ delay: 0.6, duration: 0.5 }}
            >
                <AnimatePresence mode="wait">
                    <motion.div
                        key={activeIndex}
                        className="absolute w-[90%] h-full cursor-grab active:cursor-grabbing"
                        initial={{ opacity: 0, scale: 0.9, x: 100, rotateY: -10 }}
                        animate={{ opacity: 1, scale: 1, x: 0, rotateY: 0 }}
                        exit={{ opacity: 0, scale: 0.9, x: -100, rotateY: 10 }}
                        transition={{
                            type: "spring",
                            stiffness: 300,
                            damping: 30,
                            mass: 1.2
                        }}
                        drag="x"
                        dragConstraints={{ left: 0, right: 0 }}
                        dragElastic={0.2}
                        onDragEnd={handleDragEnd}
                        style={{ x }}
                    >
                        <MenuCard
                            data={MENU_DATA[activeIndex]}
                            isActive={!showCover}
                            onHotspotClick={setSelectedItem}
                        />
                    </motion.div>
                </AnimatePresence>

                {/* Navigation Indicators */}
                <div className="absolute -bottom-12 flex gap-2 z-30">
                    {MENU_DATA.map((_, i) => (
                        <div
                            key={i}
                            className={`h-1.5 rounded-full transition-all duration-300 ${i === activeIndex ? 'w-8 bg-[#e67e22]' : 'w-2 bg-slate-600'}`}
                        />
                    ))}
                </div>
            </motion.div>

            {/* Pagination Arrows */}
            {!showCover && (
                <div className="absolute inset-x-4 top-1/2 -translate-y-1/2 flex justify-between pointer-events-none max-w-md mx-auto">
                    <button
                        onClick={() => activeIndex > 0 && setActiveIndex(prev => prev - 1)}
                        className={`p-2 rounded-full bg-black/20 backdrop-blur text-white transition-opacity pointer-events-auto hover:bg-black/40 ${activeIndex === 0 ? 'opacity-0' : 'opacity-100'}`}
                    >
                        <ChevronLeft size={24} />
                    </button>
                    <button
                        onClick={() => activeIndex < MENU_DATA.length - 1 && setActiveIndex(prev => prev + 1)}
                        className={`p-2 rounded-full bg-black/20 backdrop-blur text-white transition-opacity pointer-events-auto hover:bg-black/40 ${activeIndex === MENU_DATA.length - 1 ? 'opacity-0' : 'opacity-100'}`}
                    >
                        <ChevronRight size={24} />
                    </button>
                </div>
            )}

            {/* Bottom Sheet */}
            <ProductSheet
                item={selectedItem}
                isOpen={!!selectedItem}
                onClose={() => setSelectedItem(null)}
                onAddToCart={handleAddToCart}
            />
        </div>
    );
}