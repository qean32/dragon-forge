import { cn, getStaticUrl } from '@/lib/func';
import { CloseIcon } from '@/assets/icon';
import { PreviewEntry } from '@/lib/hook';
import { Media } from '../../media';

interface GalleryItemProps {
    entry: PreviewEntry;
    index: number;
    isRemoving: boolean;
    onRemove: (id: string) => void;
    disabled?: boolean;
}

interface GalleryPreviewProps {
    entries: PreviewEntry[];
    removing: Set<string>;
    onRemove: (id: string) => void;
    disabled?: boolean;
}

export const GalleryItem = ({
    entry,
    index,
    isRemoving,
    onRemove,
    disabled = false,
}: GalleryItemProps) => {
    const src = getStaticUrl(entry.url);

    return (
        <div
            className={cn(
                'group relative aspect-4/3 overflow-hidden rounded-lg bg-dark-card',
                'animate-[fadeIn_0.25s_ease-out]',
                isRemoving && 'animate-[fadeOut_0.2s_ease-in_forwards]',
            )}
        >
            {src ? (
                <Media
                    src={src}
                    alt=""
                    className={
                        isRemoving ? 'opacity-0' : 'transition-transform group-hover:scale-[1.01]'
                    }
                />
            ) : (
                <div className="flex h-full w-full items-center justify-center text-xs text-text-muted">
                    Нет превью
                </div>
            )}
            <button
                type="button"
                onClick={(e) => {
                    e.stopPropagation();
                    onRemove(entry.id);
                }}
                disabled={disabled}
                aria-label={`Удалить фото ${index + 1}`}
                className={cn(
                    'absolute right-1 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-black/70 text-white',
                    'opacity-0 transition-all duration-200',
                    'hover:scale-110 hover:bg-dragon',
                    'focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-platinum',
                    'group-hover:opacity-100 motion-reduce:opacity-100 [@media(hover:none)]:opacity-100',
                    disabled && 'cursor-not-allowed',
                )}
            >
                <CloseIcon aria-hidden="true" />
            </button>
        </div>
    );
};

export const GalleryPreview = ({
    entries,
    removing,
    onRemove,
    disabled = false,
}: GalleryPreviewProps) => {
    if (entries.length === 0) return null;

    return (
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-5 2xl:grid-cols-6">
            {entries.map((entry, idx) => (
                <GalleryItem
                    key={entry.id}
                    entry={entry}
                    index={idx}
                    isRemoving={removing.has(entry.id)}
                    onRemove={onRemove}
                    disabled={disabled}
                />
            ))}
        </div>
    );
};
