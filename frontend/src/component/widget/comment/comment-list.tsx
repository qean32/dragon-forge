import { Icon } from '@/assets/icon';
import type { Comment } from '@/model';
import { CommentItem } from './comment-item';

interface Props {
    comments: Comment[] | undefined;
    onDelete: (comment: Comment) => void;
    deletingId?: number | null;
    className?: string;
}

export const CommentList = ({ comments, onDelete, deletingId, className }: Props) => {
    const list = comments ?? [];
    if (list.length === 0)
        return (
            <p className="flex items-center gap-2 text-sm text-text-muted">
                <Icon name="chat" />
                Обсуждение
            </p>
        );

    return (
        <section aria-label="Комментарии" className={className}>
            <ul className="flex flex-col divide-y divide-white/10">
                {list.map((comment) => (
                    <li key={comment.id}>
                        <CommentItem comment={comment} onDelete={onDelete} busy={deletingId === comment.id} />
                    </li>
                ))}
            </ul>
        </section>
    );
};
