import { Link } from 'react-router-dom';
import { Cover, categoryArt } from '../illustration';
import { Icon } from '@/assets/icon';
import { cn } from '@/lib/func';
import type { Card as CardModel } from '@/model';

interface Props {
    data: CardModel;
    variant?: 'grid' | 'slider';
    className?: string;
    priority?: boolean;
}

export const Card = ({ data, variant = 'grid', className, priority = false }: Props) => {
    const title = data.name;
    const subtitle = data.subtitle || data.subCategory?.name || data.category?.name;
    return (
        <Link
            to={`/card/${data.id}`}
            className={cn(
                'group cover-link flex flex-col cursor-pointer text-left',
                variant === 'grid' && 'w-full',
                variant === 'slider' && 'w-36 shrink-0 snap-start sm:w-40 xl:w-44 2xl:w-48',
                className,
            )}
            aria-label={title || undefined}
        >
            <div className="cover-slot mb-3 aspect-2/3 w-full shrink-0 overflow-hidden rounded-xl bg-dark-card">
                <Cover card={data} priority={priority} />
                {data.category && (
                    <span className="cover-class" title={data.category.name}>
                        <Icon name={categoryArt(data.category.name)} size={16} />
                    </span>
                )}
            </div>

            <div className="flex min-h-14 flex-col items-start">
                <h3 className="line-clamp-2 text-[15px] font-semibold leading-tight text-smoke transition-colors">
                    {title}
                </h3>
                {subtitle && <p className="mt-1 line-clamp-1 text-xs text-smoke-muted">{subtitle}</p>}
            </div>
        </Link>
    );
};
