import { Link } from 'react-router-dom';
import { EditIcon, TrashIcon } from '@/assets/icon';
import { Button } from '@/component/ui';
import type { Dialogue } from '@/model';

interface Props {
    dialogue: Dialogue;
    onUpdate?: (dialogue: Dialogue) => void;
    onDelete?: (dialogue: Dialogue) => void;
    busy?: boolean;
}

export const DialogueItem = ({ dialogue, onUpdate, onDelete, busy = false }: Props) => {
    const { id, details } = dialogue;

    return (
        <article className="group/card relative flex h-full flex-col overflow-hidden management-card">
            <header className="relative flex items-center gap-3 border-b border-border-hover/60 px-5 py-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-border-hover bg-linear-to-br from-dark-primary to-darkness">
                </div>
                <div className="min-w-0 flex-1">
                    <Link to={'/dialogues/' + id} className="block">
                        <h3 className="truncate text-base font-semibold tracking-tight text-platinum">
                            {details.title}
                        </h3>
                    </Link>
                    <p className="mt-0.5 text-xs text-text-secondary">#{id}</p>
                </div>
                {onUpdate && (
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onUpdate(dialogue)}
                        disabled={busy}
                        aria-label={`Редактировать диалог ${details.title}`}
                        className="h-9 w-9 shrink-0 p-0 text-text-secondary hover:text-platinum"
                    >
                        <EditIcon aria-hidden="true" />
                    </Button>
                )}
                {onDelete && (
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onDelete(dialogue)}
                        disabled={busy}
                        aria-label={`Удалить диалог ${details.title}`}
                        className="h-9 w-9 shrink-0 p-0 text-text-secondary hover:bg-dragon-soft hover:text-negative"
                    >
                        <TrashIcon aria-hidden="true" />
                    </Button>
                )}
            </header>
            <div className="relative flex-1 p-2">
                <Link
                    to={'/dialogues/' + id}
                    className="block rounded-lg px-3 py-2 text-sm text-text-secondary hover:bg-dark-primary/60 hover:text-platinum"
                >
                    {details.description || details.context || 'Открыть диалог'}
                </Link>
            </div>
        </article>
    );
};
