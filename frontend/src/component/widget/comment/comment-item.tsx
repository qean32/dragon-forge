import * as React from 'react';
import { Button, FileLink } from '@/component/ui';
import { useUserStore } from '@/store/user';
import type { Comment } from '@/model';
import { cn } from '@/lib/func';

interface Props {
    comment: Comment;
    onDelete: (comment: Comment) => void;
    busy?: boolean;
    className?: string;
}

export const CommentItem = ({ comment, onDelete, busy = false, className }: Props) => {
    const user = useUserStore((state) => state.user);
    const isAuthor = Number(comment.authorId) === Number(user?.id);

    const authorName = comment.author?.name?.trim() || 'Аноним';
    const files = (comment.files ?? []).filter((x): x is string => !!x);

    const date = React.useMemo(() => {
        const d = new Date(comment.createdAt);
        return Number.isNaN(d.getTime()) ? null : d;
    }, [comment.createdAt]);

    return (
        <article className={cn('flex flex-col gap-3 pt-4', className)}>
            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 text-xs text-smoke-muted">
                <span className="font-semibold text-smoke">{authorName}</span>
                {date && <time dateTime={date.toISOString()}>{date.toLocaleString('ru-RU')}</time>}
            </div>

            {comment.message && (
                <p className="whitespace-pre-wrap text-sm leading-relaxed text-smoke">{comment.message}</p>
            )}

            {files.length > 0 && (
                <ul className="flex flex-col gap-2">
                    {files.map((url) => (
                        <li key={url}>
                            <FileLink url={url} />
                        </li>
                    ))}
                </ul>
            )}

            {isAuthor && (
                <Button
                    type="button"
                    variant="danger"
                    size="sm"
                    onClick={() => onDelete(comment)}
                    disabled={busy}
                    aria-label={`Удалить комментарий ${authorName}`}
                    className="self-start"
                >
                    {busy ? 'Удаление…' : 'Удалить'}
                </Button>
            )}
        </article>
    );
};
