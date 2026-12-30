import { StarIcon } from '@/assets/icon';
import { Tag } from '@/component/ui';
import { cn } from '@/lib/func';
import type { Tag as TagModel } from '@/model';

interface Props {
    tags?: (TagModel | string)[];
    className?: string;
}

export const Stats = ({ tags, className }: Props) => {
    const safeTags = tags ?? [];
    const hasTags = safeTags.length > 0;

    if (!hasTags) return null;

    return (
        <div className={cn('flex flex-col gap-2', className)}>
            <span className="inline-flex w-fit items-center gap-1.5 text-sm text-dragon">
                <StarIcon />
                {Number(0).toFixed(1)}
            </span>

            {hasTags && (
                <div className="flex flex-wrap items-center gap-3">
                    {safeTags.map((tag, idx) => {
                        const label = typeof tag === 'string' ? tag : tag.name;
                        const key = typeof tag === 'string' ? `${idx}-${tag}` : tag.id;
                        return <Tag key={key}>{label}</Tag>;
                    })}
                </div>
            )}
        </div>
    );
};
