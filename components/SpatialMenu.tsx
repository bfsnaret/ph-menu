"use client";

import { useState, useRef, useEffect } from "react";
import { motion, useMotionValue, AnimatePresence, PanInfo } from "framer-motion";
import { MENU_ITEMS, PRODUCTS } from "@/lib/data";
import MenuCard from "./MenuCard";
import ProductDetailSheet from "./ProductDetailSheet";
import CoverScreen from "./CoverScreen";
import { ShoppingBag, X } from "lucide-react";

export default function SpatialMenu() {
    const [showCover, setShowCover] = useState(true);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [selectedProductId, setSelectedProductId] = useState<string | null>(null);
    const [cartCount, setCartCount] = useState(0);

    const SHOP_NAME = "PizzaHouse169";
    const TABLE_NUMBER = "09";

    // We use a spring config for the "heavy page" feel
    const transition = {
        type: "spring" as const,
        stiffness: 300,
        damping: 30,
        mass: 1.2
    };

    const x = useMotionValue(0);
    const containerRef = useRef<HTMLDivElement>(null);
    const [width, setWidth] = useState(0);

    // Initial setup to ensure we have width
    useEffect(() => {
        if (containerRef.current) {
            setWidth(containerRef.current.offsetWidth);
        }
    }, []);

    const handleDragEnd = (e: any, { offset, velocity }: PanInfo) => {
        const swipe = offset.x;

        let newIndex = currentIndex;
        if (swipe < -50 || velocity.x < -500) {
            newIndex = Math.min(currentIndex + 1, MENU_ITEMS.length - 1);
        } else if (swipe > 50 || velocity.x > 500) {
            newIndex = Math.max(currentIndex - 1, 0);
        }

        setCurrentIndex(newIndex);
    };

    const handleAddToCart = () => {
        setCartCount(prev => prev + 1);
        setSelectedProductId(null);
    };

    const selectedProduct = selectedProductId ? PRODUCTS[selectedProductId] : null;

    return (
        <div className="relative w-full h-[100dvh] bg-[#0f172a] overflow-hidden flex flex-col items-center justify-center font-sans text-slate-200">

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
                        <span className="text-xs font-sans tracking-[0.2em] text-[#e67e22] mb-1 uppercase">{SHOP_NAME}</span>
                        <span className="text-xl font-serif text-white leading-none">Al Fresco Menu</span>
                    </div>
                </div>

                <div className="flex items-center gap-3">
                    {/* Table Number Badge */}
                    <div className="px-3 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/10 flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
                        <span className="text-xs font-sans font-medium text-white tracking-wide">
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
                ref={containerRef}
                className="relative w-full max-w-md h-[75vh] perspective-1000 z-10 flex items-center justify-center"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: showCover ? 0 : 1, scale: showCover ? 0.95 : 1 }}
                transition={{ delay: 0.6, duration: 0.5 }}
            >
                <motion.div
                    className="flex h-full w-full cursor-grab active:cursor-grabbing"
                    drag="x"
                    dragConstraints={{ left: 0, right: 0 }}
                    dragElastic={0.2}
                    onDragEnd={handleDragEnd}
                    animate={{ x: -currentIndex * 100 + "%" }}
                    transition={transition}
                >
                    {MENU_ITEMS.map((item, idx) => (
                        <motion.div
                            key={item.id}
                            className="min-w-full h-full p-4 box-border"
                            animate={{
                                scale: idx === currentIndex ? 1 : 0.9,
                                rotateY: idx === currentIndex ? 0 : (idx > currentIndex ? 10 : -10),
                                opacity: idx === currentIndex ? 1 : 0.5
                            }}
                            transition={transition}
                        >
                            <MenuCard item={item} onHotspotClick={setSelectedProductId} isActive={idx === currentIndex && !showCover} />
                        </motion.div>
                    ))}
                </motion.div>
            </motion.div>

            {/* Pagination Indicators */}
            <div className="absolute bottom-12 flex gap-2 z-0">
                {MENU_ITEMS.map((_, idx) => (
                    <div
                        key={idx}
                        className={`h-1.5 rounded-full transition-all duration-300 ${idx === currentIndex ? 'w-8 bg-[#e67e22]' : 'w-2 bg-slate-600'}`}
                    />
                ))}
            </div>

            <ProductDetailSheet
                product={selectedProduct}
                onClose={() => setSelectedProductId(null)}
                onAddToCart={handleAddToCart}
            />
        </div>
    );
}
