import React, { useState } from 'react';
import { ChefHat, Edit3, Plus, Trash2, Check, X, Wine, Award } from 'lucide-react';
import { MenuItemType, SettingsType } from './types';

interface CoverPageProps {
    isDesktop: boolean;
    t: any;
    settings: SettingsType;
    isAdmin: boolean;
    onOpenSettings: () => void;
    onFlip: () => void;
}

export const CoverPage: React.FC<CoverPageProps> = ({ isDesktop, t, settings, isAdmin, onOpenSettings, onFlip }) => (
    <div
        className="h-full w-full flex flex-col items-center justify-between bg-[#581c1c] relative overflow-hidden rounded-r-md shadow-2xl py-12 md:py-16"
        style={{ boxShadow: '10px 10px 30px rgba(0,0,0,0.6), inset 2px 0 5px rgba(255,255,255,0.1)' }}
        onClick={() => !isAdmin && onFlip()} // Click anywhere to open if not admin
    >
        <div className="absolute inset-0 opacity-60 mix-blend-overlay pointer-events-none" style={{ backgroundImage: `url('https://www.transparenttextures.com/patterns/leather.png')` }}></div>
        <div className="absolute left-0 top-0 bottom-0 w-3 bg-gradient-to-r from-black/40 to-transparent z-20 pointer-events-none"></div>
        <div className="absolute left-3 top-0 bottom-0 w-[1px] bg-white/10 z-20 pointer-events-none"></div>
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

            <div className="flex flex-col items-center mt-4 text-center">
                <h1 className="text-5xl md:text-7xl font-serif font-bold tracking-[0.15em] mb-4 uppercase leading-tight"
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

                <p className="font-serif italic text-xl md:text-2xl text-[#f1dca7] tracking-widest font-light"
                    style={{ textShadow: '0 2px 4px rgba(0,0,0,0.8)' }}>
                    {settings.subtitle || t.coverSubtitle}
                </p>
            </div>
        </div>

        <div className="relative z-10 flex flex-col items-center justify-end flex-1 w-full pb-8 pointer-events-none">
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
                    <span className="text-3xl font-serif font-black text-[#251515] tracking-widest leading-none" style={{ textShadow: '0 1px 0 rgba(255,255,255,0.4)' }}>TABLE 09</span>
                </div>
            </div>

            <div className="mt-12 animate-pulse text-xs uppercase tracking-[0.4em] text-[#d4af37] font-bold opacity-70">
                {isDesktop ? t.tapToOpen : t.swipeToOpen}
            </div>
        </div>
    </div>
);

export const IntroPage: React.FC<{ t: any }> = ({ t }) => (
    <div className="h-full flex flex-col items-center justify-center p-8 text-center bg-[#f0ebd8] font-serif-thai">
        <h3 className="text-4xl font-serif text-red-900 italic mb-6">{t.welcomeTitle}</h3>
        <p className="text-stone-600 font-serif leading-loose italic text-lg max-w-xs">{t.welcomeMsg}</p>
    </div>
);

interface MenuPageProps {
    title: string;
    items: MenuItemType[];
    pageNum: number;
    isAdmin: boolean;
    onAction: (action: string, payload: any) => void;
    onSelect: (item: MenuItemType, e: React.MouseEvent) => void;
    onClose: () => void;
    isRightPage?: boolean;
    t: any;
}

export const MenuPage: React.FC<MenuPageProps> = ({ title, items, pageNum, isAdmin, onAction, onSelect, onClose, isRightPage, t }) => (
    <div className="h-full flex flex-col relative font-serif-thai">
        {/* Swipe Handle Header (Mobile Only) */}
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
        <div className="md:hidden px-4 pb-2 text-center pt-2">
            <h2 className="text-2xl font-serif text-red-900">{title}</h2>
        </div>

        {isAdmin && (
            <div className="bg-red-800 text-white text-xs py-1 px-4 flex justify-between items-center shadow-inner">
                <span>{t.adminMode}</span>
                <button onClick={() => onAction('add', {})} className="bg-white text-red-800 px-2 rounded-sm font-bold flex items-center gap-1 hover:bg-red-50"><Plus size={10} /> {t.addItem}</button>
            </div>
        )}
        <div className="flex-1 overflow-y-auto p-4 md:px-8 pb-20 md:pb-8 scrollbar-hide">
            <div className="grid grid-cols-1 gap-6">
                {items.length === 0 && <div className="text-center text-stone-400 italic py-10">No items available</div>}
                {items.map(item => (
                    <MenuItem key={item.id} item={item} isAdmin={isAdmin} onAction={onAction} onClick={(e) => !isAdmin && onSelect(item, e)} t={t} />
                ))}
            </div>
        </div>
        <div className={`absolute bottom-3 ${isRightPage ? 'right-6' : 'left-6'} text-stone-400 font-serif italic text-sm hidden md:block`}>- {pageNum} -</div>
    </div>
);

interface MenuItemProps {
    item: MenuItemType;
    isAdmin: boolean;
    onAction: (action: string, payload: any) => void;
    onClick?: (e: React.MouseEvent) => void;
    t: any;
}

const MenuItem: React.FC<MenuItemProps> = ({ item, isAdmin, onAction, onClick, t }) => {
    const [editing, setEditing] = useState(false);
    const [form, setForm] = useState({ ...item });
    const handleSave = () => { onAction('update', { id: item.id, updates: { ...form, price: parseInt(form.price as any) } }); setEditing(false); };

    if (editing) return (
        <div className="bg-white p-2 rounded shadow border border-yellow-300 space-y-2 text-sm font-sans" onClick={e => e.stopPropagation()}>
            <input className="w-full border p-1 rounded" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder={t.name} />
            <textarea className="w-full border p-1 rounded" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} placeholder={t.desc} />
            <div className="flex gap-2">
                <input className="w-20 border p-1 rounded" type="number" value={form.price} onChange={e => setForm({ ...form, price: Number(e.target.value) })} placeholder={t.price} />
                <button onClick={handleSave} className="bg-green-600 text-white px-2 rounded"><Check size={14} /></button>
                <button onClick={() => setEditing(false)} className="bg-stone-400 text-white px-2 rounded"><X size={14} /></button>
            </div>
        </div>
    );

    return (
        <div onClick={onClick} className="flex gap-4 p-3 rounded-2xl hover:bg-stone-50 transition-all cursor-pointer group relative items-start">
            <div className="w-28 h-28 shrink-0 rounded-2xl overflow-hidden shadow-[0_8px_16px_rgba(0,0,0,0.15)] relative bg-stone-200 border border-white">
                <img src={item.image} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" alt={item.name} />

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
                            <button onClick={(e) => { e.stopPropagation(); onAction('delete', item.id); }} className="p-1.5 bg-red-100 text-red-600 rounded hover:bg-red-200"><Trash2 size={14} /></button>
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
