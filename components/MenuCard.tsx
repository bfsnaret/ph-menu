import { MenuItem } from "@/lib/data";
import Hotspot from "./Hotspot";
import { motion } from "framer-motion";

interface MenuCardProps {
    item: MenuItem;
    isActive: boolean;
    onHotspotClick: (linkedItemId: string) => void;
}

export default function MenuCard({ item, isActive, onHotspotClick }: MenuCardProps) {
    return (
        <div className="relative w-full h-full overflow-hidden rounded-[2rem] bg-slate-800 shadow-2xl border border-white/5 group">
            <div className="absolute inset-0">
                <img
                    src={item.imageUrl}
                    alt={item.name}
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
                    <p className="text-[#e67e22] font-sans text-xs font-bold tracking-widest uppercase mb-2">
                        Course {item.id}
                    </p>
                    <h2 className="text-5xl font-serif text-white mb-2 shadow-sm leading-tight">
                        {item.name}
                    </h2>
                    <p className="text-slate-300 font-sans text-sm max-w-[200px]">
                        {item.description}
                    </p>
                </motion.div>
            </div>

            <div className="absolute inset-0 z-20">
                {isActive && item.hotspots.map((hs) => (
                    <Hotspot
                        key={hs.id}
                        x={hs.x}
                        y={hs.y}
                        onClick={() => onHotspotClick(hs.linkedItemId)}
                    />
                ))}
            </div>

            <div className="absolute bottom-8 w-full text-center z-10 pointer-events-none">
                <motion.span
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 0.5 }}
                    className="text-white/60 text-xs font-sans tracking-wider"
                >
                    TAP THE DOTS TO ORDER
                </motion.span>
            </div>
        </div>
    );
}
