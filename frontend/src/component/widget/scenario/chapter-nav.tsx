import type { Chapter } from '@/model';
import type { ApplyScenario, ScenarioModal } from '@/model/scenario';
import { chapterOrder } from '@/lib/func/scenario';
import { getDraft } from '@/lib/func/scenario-drafts';
import { ScenarioIcon } from './scenario-icon';
import { GraphIcon } from '../card-graph/graph-icon';

interface Props {
    chapters: Chapter[];
    active?: number;
    select: (id: number) => void;
    apply: ApplyScenario;
    open: (modal: ScenarioModal) => void;
    disabled: boolean;
}
export function ChapterNav({ chapters, active, select, open, apply, disabled }: Props) {
    return (
        <nav className="chapter-nav" aria-label="Оглавление">
            <h2>
                Главы <span>{chapters.length}</span>
            </h2>
            <ol>
                {chapters.map((c, index) => (
                    <li key={c.id} data-current={active === c.id}>
                        <button
                            type="button"
                            className="chapter-select"
                            aria-current={active === c.id ? 'page' : undefined}
                            onClick={() => select(c.id)}
                        >
                            <span>{String(c.position).padStart(2, '0')}</span>
                            {c.title}
                            {getDraft(c.id) && c.id !== active && (
                                <small aria-label="Черновик" title="Черновик">
                                    ●
                                </small>
                            )}
                        </button>
                        {active === c.id && (
                            <div className="chapter-order">
                                {([-1, 1] as const).map((offset) => {
                                    const title = offset === -1 ? 'Переместить выше' : 'Переместить ниже';
                                    return (
                                        <button
                                            type="button"
                                            key={offset}
                                            disabled={disabled || !chapters[index + offset]}
                                            title={title}
                                            aria-label={title}
                                            onClick={() =>
                                                apply({
                                                    type: 'reorder',
                                                    ids: chapterOrder(chapters, c.id, offset),
                                                })
                                            }
                                        >
                                            <ScenarioIcon name={offset === -1 ? 'up' : 'down'} size={15} />
                                        </button>
                                    );
                                })}
                            </div>
                        )}
                    </li>
                ))}
            </ol>
            <button
                type="button"
                className="graph-square"
                disabled={disabled}
                onClick={() => open({ type: 'add' })}
            >
                <GraphIcon name="plus" size={16} />
                Добавить главу
            </button>
        </nav>
    );
}
