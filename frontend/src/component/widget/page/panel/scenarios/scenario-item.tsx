import { Link } from 'react-router-dom';
import { EditIcon, TrashIcon } from '@/assets/icon';
import { chapterCount } from '@/lib/func';
import type { Scenario } from '@/model';
import { CardAvatar, Initial, CardActionButton } from '../ui';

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
                <CardAvatar>
                    <Initial name={details.title} />
                </CardAvatar>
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
                    <CardActionButton
                        onClick={() => onUpdate(scenario)}
                        disabled={busy}
                        ariaLabel={`Редактировать сценарий ${details.title}`}
                        variant="edit"
                    >
                        <EditIcon aria-hidden="true" />
                    </CardActionButton>
                )}
                {onDelete && (
                    <CardActionButton
                        onClick={() => onDelete(scenario)}
                        disabled={busy}
                        ariaLabel={`Удалить сценарий ${details.title}`}
                        variant="delete"
                    >
                        <TrashIcon aria-hidden="true" />
                    </CardActionButton>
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
