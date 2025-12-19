"use client";

import React, { useState } from 'react';
import { QRCodeCanvas } from 'qrcode.react';
import { TRANSLATIONS } from '@/components/digital-menu/translations';
import Link from 'next/link';

const QRGeneratorPage: React.FC = () => {
    const [tableNumber, setTableNumber] = useState('');
    const [qrValue, setQrValue] = useState('');
    const lang = 'th';

    const generateQrCode = () => {
        if (tableNumber) {
            // Assuming the base URL for the menu is where this app is hosted
            const baseUrl = window.location.origin; 
            setQrValue(`${baseUrl}/table/${tableNumber}`);
        }
    };

    const downloadQrCode = () => {
        const canvas = document.getElementById("qrcode-canvas") as HTMLCanvasElement;
        if (canvas) {
            const pngUrl = canvas.toDataURL("image/png");
            const downloadLink = document.createElement("a");
            downloadLink.href = pngUrl;
            downloadLink.download = `table-${tableNumber}-qr-code.png`;
            document.body.appendChild(downloadLink);
            downloadLink.click();
            document.body.removeChild(downloadLink);
        }
    };

    return (
        <div className="min-h-screen bg-slate-900 text-white p-8">
            <Link href="/admin" className="text-accent hover:underline mb-6 block">&larr; {TRANSLATIONS[lang].adminMode}</Link>
            <h1 className="text-4xl font-serif text-accent mb-8">{TRANSLATIONS[lang].generateQRCode}</h1>

            <div className="mb-6">
                <label htmlFor="tableNumber" className="block text-slate-300 text-lg mb-2">
                    {TRANSLATIONS[lang].tableNumber}
                </label>
                <input
                    type="number"
                    id="tableNumber"
                    className="w-full max-w-sm bg-slate-800 border border-slate-700 rounded-lg py-3 px-4 text-white text-xl focus:outline-none focus:ring-2 focus:ring-orange-500"
                    value={tableNumber}
                    onChange={(e) => setTableNumber(e.target.value)}
                    placeholder="เช่น 1, 2, 3..."
                />
            </div>

            <button
                onClick={generateQrCode}
                className="bg-[#e67e22] text-white font-serif font-bold py-3 px-6 rounded-xl hover:bg-orange-600 transition-colors active:scale-95 shadow-lg shadow-orange-900/50 mb-8"
            >
                {TRANSLATIONS[lang].generateQRCode}
            </button>

            {qrValue && (
                <div className="bg-slate-800 p-6 rounded-lg shadow-lg text-center">
                    <h2 className="text-2xl font-serif text-white mb-4">{TRANSLATIONS[lang].qrCodeForTable} {tableNumber}</h2>
                    <div className="bg-white p-4 inline-block rounded-lg mb-4">
                        <QRCodeCanvas
                            id="qrcode-canvas"
                            value={qrValue}
                            size={256}
                            level="H"
                            includeMargin={false}
                        />
                    </div>
                    <button
                        onClick={downloadQrCode}
                        className="bg-slate-700 text-white font-serif font-bold py-2 px-4 rounded-lg hover:bg-slate-600 transition-colors active:scale-95"
                    >
                        {TRANSLATIONS[lang].downloadQr}
                    </button>
                </div>
            )}
        </div>
    );
};

export default QRGeneratorPage;
