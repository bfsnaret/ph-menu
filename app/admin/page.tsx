import React from 'react';
import Link from 'next/link';
import { TRANSLATIONS } from '@/components/digital-menu/translations';

const AdminPage: React.FC = () => {
    const lang = 'th'; // Assuming default language for admin is Thai

    return (
        <div className="min-h-screen bg-slate-900 text-white p-8">
            <h1 className="text-4xl font-serif text-accent mb-8">{TRANSLATIONS[lang].adminMode}</h1>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <Link href="/admin/menu">
                    <div className="bg-slate-800 p-6 rounded-lg shadow-lg hover:bg-slate-700 transition-colors cursor-pointer">
                        <h2 className="text-2xl font-serif mb-2">{TRANSLATIONS[lang].addItem} / {TRANSLATIONS[lang].editMenu}</h2>
                        <p className="text-slate-300">{TRANSLATIONS[lang].manageMenuItemsDescription}</p>
                    </div>
                </Link>
                <Link href="/admin/qr-generator">
                    <div className="bg-slate-800 p-6 rounded-lg shadow-lg hover:bg-slate-700 transition-colors cursor-pointer">
                        <h2 className="text-2xl font-serif mb-2">{TRANSLATIONS[lang].generateQRCode}</h2>
                        <p className="text-slate-300">{TRANSLATIONS[lang].generateQRCodeDescription}</p>
                    </div>
                </Link>
                <Link href="/admin/settings">
                    <div className="bg-slate-800 p-6 rounded-lg shadow-lg hover:bg-slate-700 transition-colors cursor-pointer">
                        <h2 className="text-2xl font-serif mb-2">{TRANSLATIONS[lang].settings}</h2>
                        <p className="text-slate-300">{TRANSLATIONS[lang].shopSettingsDescription}</p>
                    </div>
                </Link>
            </div>
        </div>
    );
};

export default AdminPage;
