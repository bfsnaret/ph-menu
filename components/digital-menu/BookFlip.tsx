import React from 'react';
import { DEFAULT_SETTINGS } from './constants';

export const WoodBackground = ({ image }: { image?: string }) => (
    <div
        className="absolute inset-0 bg-stone-900 z-0 transition-all duration-1000"
        style={{
            backgroundImage: `url('${image && image.length > 10 ? image : DEFAULT_SETTINGS.background}')`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            filter: 'brightness(0.6) contrast(1.1)'
        }}
    />
);

export const PaperTexture = () => (
    <div className="absolute inset-0 pointer-events-none opacity-60 mix-blend-multiply z-0" style={{ backgroundImage: `url("https://www.transparenttextures.com/patterns/cream-paper.png")`, backgroundSize: '300px' }} />
);

interface BookSheetProps {
    index: number;
    currentPage: number;
    totalPages: number;
    isDesktop: boolean;
    front: React.ReactNode;
    back: React.ReactNode;
    onCoverClick?: () => void;
}

export const BookSheet: React.FC<BookSheetProps> = ({ index, currentPage, totalPages, isDesktop, front, back, onCoverClick }) => {
    let rotation = 'rotate-y-0';
    let position = 'left-0 md:left-1/2 md:-translate-x-1/2';
    let zIndex = (totalPages - index) * 10;

    if (isDesktop) {
        position = 'left-1/2 md:w-[45%] w-full h-[96%] top-[2%] origin-left';
        if (currentPage > index) {
            rotation = '-rotate-y-180';
            zIndex = index;
        } else {
            rotation = 'rotate-y-0';
            zIndex = (totalPages - index) * 10;
        }
    } else {
        position = 'left-0 w-full h-[98%] top-[1%] origin-left';
        if (currentPage > index) {
            rotation = '-rotate-y-180';
            zIndex = index;
        } else {
            rotation = 'rotate-y-0';
            zIndex = (totalPages - index) * 10 + (currentPage === index ? 5 : 0);
        }
    }

    return (
        <div
            className={`absolute transition-all duration-1000 ease-book transform-style-3d ${position} ${rotation}`}
            style={{ zIndex }}
            onClick={onCoverClick}
        >
            <div className="absolute inset-0 backface-hidden bg-[#fdfbf7] rounded-lg md:rounded-r-md md:rounded-l-none shadow-[inset_0_0_40px_rgba(0,0,0,0.1)] border-r border-stone-200 overflow-hidden book-shadow">
                <PaperTexture />
                {front}
            </div>
            <div className="absolute inset-0 backface-hidden -rotate-y-180 bg-[#f0ebd8] rounded-lg shadow-[inset_0_0_40px_rgba(0,0,0,0.1)] overflow-hidden border-l border-stone-300">
                <PaperTexture />
                {back}
            </div>
        </div>
    );
};
