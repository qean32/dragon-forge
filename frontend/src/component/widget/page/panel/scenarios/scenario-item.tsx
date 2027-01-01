import { Link } from 'react-router-dom';
import { EditIcon, TrashIcon } from '@/assets/icon';
import { Button } from '@/component/ui';
import { chapterCount } from '@/lib/func';
import type { Scenario } from '@/model';

interface Props {
    scenario: Scenario;
    onUpdate?: (scenario: Scenario) => void;
    onDelete?: (scenario: Scenario) => void;
    busy?: boolean;
}

export const ScenarioItem = ({ scenario, onUpdate, onDelete, busy = false }: Props) => {
    const { id, details, chapterCount: chapters } = scenario;

    return (
        <article className="group/card relative flex h-full flex-col overflow-hidden management-card">
            <header className="relative flex items-center gap-3 border-b border-border-hover/60 px-5 py-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-border-hover bg-linear-to-br from-dark-primary to-darkness">
                </div>
                <div className="min-w-0 flex-1">
                    <Link to={'/scenarios/' + id} className="block">
                        <h3 className="truncate text-base font-semibold tracking-tight text-platinum">
                            {details.title}
                        </h3>
                    </Link>
                    <p className="mt-0.5 text-xs text-text-secondary">
                        #{id} · {chapterCount(chapters)}
                    </p>
                </div>
                {onUpdate && (
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onUpdate(scenario)}
                        disabled={busy}
                        aria-label={`Редактировать сценарий ${details.title}`}
                        className="h-9 w-9 shrink-0 p-0 text-text-secondary hover:text-platinum"
                    >
                        <EditIcon aria-hidden="true" />
                    </Button>
                )}
                {onDelete && (
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onDelete(scenario)}
                        disabled={busy}
                        aria-label={`Удалить сценарий ${details.title}`}
                        className="h-9 w-9 shrink-0 p-0 text-text-secondary hover:bg-dragon-soft hover:text-negative"
                    >
                        <TrashIcon aria-hidden="true" />
                    </Button>
                )}
            </header>
            <div className="relative flex-1 p-2">
                <Link
                    to={'/scenarios/' + id}
                    className="block rounded-lg px-3 py-2 text-sm text-text-secondary hover:bg-dark-primary/60 hover:text-platinum"
                >
                    {details.description || 'Открыть сценарий'}
                </Link>
            </div>
        </article>
    );
};
