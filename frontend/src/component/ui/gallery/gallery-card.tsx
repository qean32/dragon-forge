import { Media } from '../illustration';
import { getStaticUrl } from '@/lib/func';
import { useModal } from '@/store';
import { ImageModal } from '@/component/widget/modal';
import { cn } from '@/lib/func';

interface Props {
    image: string;
    alt: string;
    className?: string;
}

export const GalleryCard = ({ image, alt, className }: Props) => {
    const { open } = useModal();
    const src = getStaticUrl(image);

    return (
        <button
            type="button"
            onClick={() => open(ImageModal, { src, alt })}
            aria-label={`Открыть изображение: ${alt}`}
            className={cn(
                'group w-36 shrink-0 snap-start cursor-pointer text-left sm:w-44 2xl:w-52',
                'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-platinum',
                className,
            )}
        >
            <div className="relative aspect-4/3 w-full overflow-hidden rounded-xl bg-dark-card">
                <Media src={src} alt={alt} className="transition-opacity group-hover:opacity-70" />
            </div>
        </button>
    );
};
