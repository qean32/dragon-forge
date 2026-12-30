import { Media } from '@/component/ui/illustration';
interface Props {
    src: string;
    alt: string;
}

export const ImageModal = ({ src, alt }: Props) => {
    return (
        <div role="dialog" aria-modal="true" aria-label={alt || 'Просмотр изображения'}>
            <div className="h-[75dvh] w-[min(80vw,64rem)] max-w-full">
                <Media src={src} alt={alt} priority className="image-zoom rounded-xl" />
            </div>
        </div>
    );
};
