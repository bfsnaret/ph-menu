"use client";

import { motion } from "framer-motion";
import { ChevronRight } from "lucide-react";
import { useState } from "react";

const SHOP_NAME = "PizzaHouse169";
// Use a placeholder or the actual logo URL from the project if available. 
// For now matching sample.jsx's logic but using a local asset if I had one, 
// or the remote one from sample.jsx as a placeholder.
const LOGO_URL = "https://images.unsplash.com/photo-1513104890138-7c749659a591?q=80&w=300&auto=format&fit=crop";

interface CoverScreenProps {
    onEnter: () => void;
}

export default function CoverScreen({ onEnter }: CoverScreenProps) {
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
                        alt={`${SHOP_NAME} Logo`}
                        className="w-full h-full object-cover opacity-90"
                    />
                    <div className="absolute inset-0 ring-1 ring-inset ring-white/10 rounded-full" />
                </div>

                <h1 className="text-5xl font-serif text-white mb-2 tracking-tight">
                    {SHOP_NAME}
                </h1>
                <p className="text-[#e67e22] font-sans text-sm tracking-[0.3em] uppercase mb-12">
                    Authentic Italian Taste
                </p>

                <motion.button
                    onClick={onEnter}
                    whileTap={{ scale: 0.95 }}
                    className="group relative px-8 py-4 bg-white text-[#0f172a] rounded-full font-sans font-bold tracking-wider overflow-hidden"
                >
                    <span className="relative z-10 flex items-center gap-2">
                        OPEN MENU <ChevronRight size={16} />
                    </span>
                    <div className="absolute inset-0 bg-[#e67e22] translate-y-[100%] group-hover:translate-y-0 transition-transform duration-300" />
                </motion.button>
            </motion.div>
        </motion.div>
    );
}
