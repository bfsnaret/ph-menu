"use client";

import { MenuItemType, Topping } from "@/components/digital-menu/types";
import { motion, AnimatePresence } from "framer-motion";
import { X, ShoppingBag, Plus, Minus } from "lucide-react";
import { useState, useEffect } from "react";

interface ProductDetailSheetProps {
    product: MenuItemType | null;
    onClose: () => void;
    onAddToCart: (item: MenuItemType, quantity: number, selectedToppings: Topping[]) => void;
}

export default function ProductDetailSheet({ product, onClose, onAddToCart }: ProductDetailSheetProps) {
    const [quantity, setQuantity] = useState(1);
    const [selectedToppings, setSelectedToppings] = useState<Topping[]>([]);
    
    // Reset state when product changes
    useEffect(() => {
        if (product) {
            setQuantity(1);
            setSelectedToppings([]);
        }
    }, [product]);

    if (!product) return null;

    const toppingPrice = selectedToppings.reduce((sum, t) => sum + t.price, 0);
    const totalPrice = (product.price + toppingPrice) * quantity;

    const handleToppingToggle = (topping: Topping) => {
        setSelectedToppings(prev => {
            const exists = prev.some(t => t.name === topping.name);
            if (exists) {
                return prev.filter(t => t.name !== topping.name);
            } else {
                return [...prev, topping];
            }
        });
    };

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
                        className="fixed bottom-0 left-0 right-0 bg-[#1e293b] rounded-t-3xl z-50 p-6 shadow-2xl border-t border-slate-700 max-h-[90vh] overflow-y-auto"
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

                        {/* Toppings Section */}
                        {product.options?.toppings && product.options.toppings.length > 0 && (
                            <div className="mb-6">
                                <h4 className="text-white font-serif mb-3">เพิ่มเติม (Extra Toppings)</h4>
                                <div className="space-y-2">
                                    {product.options.toppings.map((topping, index) => {
                                         const isSelected = selectedToppings.some(t => t.name === topping.name);
                                         return (
                                            <div 
                                                key={index}
                                                className={`flex items-center justify-between p-3 rounded-lg border cursor-pointer transition-colors ${
                                                    isSelected 
                                                    ? "bg-slate-700 border-orange-500" 
                                                    : "bg-slate-800 border-slate-700 hover:bg-slate-750"
                                                }`}
                                                onClick={() => handleToppingToggle(topping)}
                                            >
                                                <span className="text-slate-200">{topping.name}</span>
                                                <div className="flex items-center gap-2">
                                                    <span className="text-accent font-bold text-sm">+฿{topping.price}</span>
                                                    {isSelected && <div className="w-4 h-4 rounded-full bg-orange-500" />}
                                                </div>
                                            </div>
                                         );
                                    })}
                                </div>
                            </div>
                        )}

                        {/* Quantity Selector */}
                        <div className="flex items-center justify-center gap-6 mb-6">
                            <button 
                                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                                className="w-10 h-10 rounded-full bg-slate-700 text-white flex items-center justify-center hover:bg-slate-600"
                            >
                                <Minus size={18} />
                            </button>
                            <span className="text-2xl font-serif text-white w-8 text-center">{quantity}</span>
                            <button 
                                onClick={() => setQuantity(quantity + 1)}
                                className="w-10 h-10 rounded-full bg-slate-700 text-white flex items-center justify-center hover:bg-slate-600"
                            >
                                <Plus size={18} />
                            </button>
                        </div>

                        <button
                            onClick={() => {
                                onAddToCart(product, quantity, selectedToppings);
                                onClose();
                            }}
                            className="w-full bg-[#e67e22] text-white font-serif font-bold py-4 rounded-xl flex items-center justify-center gap-2 hover:bg-orange-600 transition-colors active:scale-95 shadow-lg shadow-orange-900/50"
                        >
                            <ShoppingBag size={20} />
                            Add to Order - ฿{totalPrice}
                        </button>

                        {/* Safe Area for Mobile Home Indicator */}
                        <div className="h-4" />
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
}
