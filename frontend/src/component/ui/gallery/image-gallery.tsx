import { Media, Illustration, type Artwork } from '../illustration';
import * as React from 'react';
import { cn, getStaticUrl } from '@/lib/func';

interface Props {
    images: string[];
    alt?: string;
    art?: Artwork;
    className?: string;
    /** Открывать большое изображение по клику. */
    onImageClick?: (src: string, index: number) => void;
}

export const ImageGallery = ({ images, art = 'book', alt = '', className, onImageClick }: Props) => {
    const [activeIdx, setActiveIdx] = React.useState(0);

    React.useEffect(() => {
        if (activeIdx >= images.length) setActiveIdx(0);
    }, [images.length, activeIdx]);

    const safeIdx = Math.min(activeIdx, images.length - 1);
    const activeSrc = getStaticUrl(images[safeIdx] ?? '');

    return (
        <div className={cn('flex flex-col gap-3', className)}>
            <div className="relative h-80 w-full max-w-[60vh] overflow-hidden rounded-xl bg-dark-card sm:h-105 min-[90rem]:h-85 2xl:h-110">
                <Media src={activeSrc} alt={alt} priority fallback={<Illustration art={art} />} />
                {activeSrc && onImageClick && (
                    <button
                        type="button"
                        onClick={() => onImageClick(activeSrc, safeIdx)}
                        aria-label="Открыть изображение"
                        className="absolute inset-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-platinum"
                    />
                )}
            </div>

            {images.length > 1 && (
                <div
                    className="flex gap-2 overflow-x-auto pb-2 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] scrollbar-width:none"
                    role="tablist"
                    aria-label="Миниатюры"
                >
                    {images.map((img, idx) => (
                        <button
                            key={`${idx}-${img}`}
                            type="button"
                            role="tab"
                            aria-selected={safeIdx === idx}
                            aria-label={`Показать изображение ${idx + 1}`}
                            onClick={() => setActiveIdx(idx)}
                            className={cn(
                                'relative h-14 w-10 shrink-0 overflow-hidden rounded-md border-2 transition-colors sm:h-16 sm:w-12',
                                'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-platinum',
                                safeIdx === idx
                                    ? 'border-dragon'
                                    : 'border-transparent opacity-60 hover:opacity-100',
                            )}
                        >
                            <Media src={getStaticUrl(img)} alt="" />
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
};
