"use client";

import { motion } from "framer-motion";

interface HotspotProps {
    x: number;
    y: number;
    onClick: () => void;
}

export default function Hotspot({ x, y, onClick }: HotspotProps) {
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
}
