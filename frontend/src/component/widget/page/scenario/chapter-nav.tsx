import type { Chapter, ApplyScenario } from '@/model';
import { chapterOrder, getDraft } from '@/lib/func';
import { Icon } from '@/assets/icon';
import { Button } from '@/component/ui';

interface Props {
    chapters: Chapter[];
    active?: number;
    select: (id: number) => void;
    apply: ApplyScenario;
    disabled: boolean;
    onCreate: () => void;
}

export function ChapterNav({
    chapters,
    active,
    select,
    apply,
    disabled,
    onCreate,
}: Props) {
    const handleReorder = (chapterId: number, offset: -1 | 1) => {
        apply({
            type: 'reorder',
            ids: chapterOrder(chapters, chapterId, offset),
        });
    };
    console.log(chapters)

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
                                        <Button
                                            key={offset}
                                            type="button"
                                            variant="ghost"
                                            size="sm"
                                            disabled={disabled || !chapters[index + offset]}
                                            title={title}
                                            aria-label={title}
                                            icon={<Icon name={offset === -1 ? 'up' : 'down'} size={15} />}
                                            onClick={() => handleReorder(c.id, offset)}
                                        />
                                    );
                                })}
                            </div>
                        )}
                    </li>
                ))}
            </ol>
            <Button
                type="button"
                variant="secondary"
                size="sm"
                disabled={disabled}
                icon={<Icon name="plus" size={16} />}
                onClick={onCreate}
            >
                Добавить главу
            </Button>
        </nav>
    );
}
