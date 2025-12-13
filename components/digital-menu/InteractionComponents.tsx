import React, { useState, useEffect, useRef } from 'react';
import { ShoppingCart, ChefHat, X, Plus, Save, Trash2, Loader, Settings, Image as ImageIcon, RefreshCcw, Sparkles, Send, Wine, Award } from 'lucide-react';
import { MenuItemType, SettingsType } from './types';
import { callGemini } from '@/lib/gemini';
import { DEFAULT_SETTINGS } from './constants';

// --- Item Drawer ---
interface ItemDrawerProps {
    item: MenuItemType;
    onClose: () => void;
    onAdd: (item: MenuItemType, opts: any) => void;
    t: any;
    originRect: DOMRect | null;
    lang: string;
}

export const ItemDrawer: React.FC<ItemDrawerProps> = ({ item, onClose, onAdd, t, originRect, lang }) => {
    const [opts, setOpts] = useState({ size: item.options?.size?.[1], toppings: [] as string[] });
    const [isAnimating, setIsAnimating] = useState(true);
    const [swipeY, setSwipeY] = useState(0);
    const [pairing, setPairing] = useState<string | null>(null);
    const [loadingPairing, setLoadingPairing] = useState(false);

    const startY = useRef(0);
    const currentY = useRef(0);

    // --- Magic Motion Effect ---
    const [imgStyle, setImgStyle] = useState<React.CSSProperties>({});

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

    const toggleTopping = (topping: string) => {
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
    const handleTouchStart = (e: React.TouchEvent) => {
        startY.current = e.touches[0].clientY;
    };

    const handleTouchMove = (e: React.TouchEvent) => {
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
                    alt={item.name}
                />
            )}

            <div
                className={`relative w-full md:max-w-md h-[85%] bg-[#fdfbf7] rounded-t-[2rem] shadow-2xl flex flex-col overflow-hidden transition-transform duration-300 ease-out`}
                style={{
                    opacity: isAnimating ? 0 : 1,
                    transform: `translateY(${swipeY}px)`
                }}
            >

                {/* Swipe Handle Area */}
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

// --- Cart Drawer ---

interface CartDrawerProps {
    cart: any[];
    onClose: () => void;
    onRemove: (id: number) => void;
    total: number;
    t: any;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({ cart, onClose, onRemove, total, t }) => (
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
                        <img src={i.image} className="w-16 h-16 rounded object-cover grayscale opacity-80" alt={i.name} />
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

// --- Settings Modal ---
interface SettingsModalProps {
    onClose: () => void;
    currentSettings: SettingsType;
    onUpdate: (settings: SettingsType) => Promise<boolean>;
    t: any;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({ onClose, currentSettings, onUpdate, t }) => {
    const [form, setForm] = useState(currentSettings);
    const [saving, setSaving] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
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
                            {form.logo && <img src={form.logo} className="w-8 h-8 rounded border object-cover" alt="Logo" />}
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

// --- Add Item Modal ---
interface AddItemModalProps {
    onClose: () => void;
    onAdd: (data: any) => void;
    t: any;
    lang: string;
}

export const AddItemModal: React.FC<AddItemModalProps> = ({ onClose, onAdd, t, lang }) => {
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

// --- Chat Bot ---
interface ChatBotProps {
    onClose: () => void;
    menuItems: MenuItemType[];
    cart: any[];
    t: any;
    lang: string;
}

export const ChatBot: React.FC<ChatBotProps> = ({ onClose, menuItems, cart, t, lang }) => {
    const [messages, setMessages] = useState<{ role: string, text: string }[]>([{ role: 'bot', text: t.chefGreeting }]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const scrollRef = useRef<HTMLDivElement>(null);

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
