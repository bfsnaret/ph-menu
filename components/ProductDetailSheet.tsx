"use client";

import { ProductDetail } from "@/lib/data";
import { motion, AnimatePresence } from "framer-motion";
import { X, ShoppingBag } from "lucide-react";

interface ProductDetailSheetProps {
    product: ProductDetail | null;
    onClose: () => void;
    onAddToCart?: () => void;
}

export default function ProductDetailSheet({ product, onClose, onAddToCart }: ProductDetailSheetProps) {
    return (
        <AnimatePresence>
            {product && (
                <>
                    {/* Backdrop */}
                    <motion.div
                        className="fixed inset-0 bg-black/60 z-40 backdrop-blur-sm"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                    />

                    {/* Sheet */}
                    <motion.div
                        className="fixed bottom-0 left-0 right-0 bg-[#1e293b] rounded-t-3xl z-50 p-6 shadow-2xl border-t border-slate-700"
                        initial={{ y: "100%" }}
                        animate={{ y: 0 }}
                        exit={{ y: "100%" }}
                        transition={{ type: "spring", damping: 25, stiffness: 300 }}
                    >
                        <div className="flex justify-between items-start mb-4">
                            <div>
                                <h3 className="font-serif text-2xl text-white mb-1">{product.name}</h3>
                                <span className="text-accent font-bold text-lg">฿{product.price}</span>
                            </div>
                            <button onClick={onClose} className="p-2 bg-slate-800 rounded-full text-slate-400 hover:text-white">
                                <X size={20} />
                            </button>
                        </div>

                        <p className="text-slate-300 font-sans text-sm mb-6 leading-relaxed">
                            {product.description}
                        </p>

                        <button
                            onClick={() => {
                                onAddToCart?.();
                                onClose();
                            }}
                            className="w-full bg-[#e67e22] text-white font-serif font-bold py-4 rounded-xl flex items-center justify-center gap-2 hover:bg-orange-600 transition-colors active:scale-95 shadow-lg shadow-orange-900/50"
                        >
                            <ShoppingBag size={20} />
                            Add to Order
                        </button>

                        {/* Safe Area for Mobile Home Indicator */}
                        <div className="h-4" />
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
}
