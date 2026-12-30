import { Media } from '@/component/ui';
import { cn } from '@/lib/func';

interface Props {
    className?: string;
    images?: string[];
}

export const Carousel = ({ className, images }: Props) => (
    <div aria-hidden="true" className={cn('overflow-hidden', className)}>
        <div className="carousel w-[200%] bg-dark py-4 motion-reduce:animate-none">
            {[0, 1].map((row) => (
                <div
                    key={row}
                    className="flex h-28 w-full shrink-0 items-center gap-3 px-3 sm:h-36 sm:gap-4 sm:px-4"
                >
                    {images && images.map((src, i) => (
                        <div
                            key={i}
                            className="h-full w-40 shrink-0 overflow-hidden rounded-xl sm:w-52 lg:w-64"
                        >
                            {images ? <Media src={src} alt="" /> : <></>}
                        </div>
                    ))}
                </div>
            ))}
        </div>
    </div>
);
