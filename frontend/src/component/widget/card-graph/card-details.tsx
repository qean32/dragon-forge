import { Link } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import type { Attribute, Card } from '@/model';
import { calculateAttributes, parseAttributes } from '@/lib/func/attributes';
import { GraphIcon } from './graph-icon';

interface StatsProps {
    title: string;
    attributes: string;
    stats?: Attribute[] | null;
}

function Stats({ title, attributes, stats }: StatsProps) {
    const raw = parseAttributes(attributes);
    const values = { ...raw, ...calculateAttributes(stats ?? [], raw) };
    const keys = stats?.length ? stats.map((stat) => stat.name) : Object.keys(raw);
    if (!keys.length) return null;
    return (
        <section>
            <h3>{title}</h3>
            <dl>
                {keys.map((name) => (
                    <div key={name}>
                        <dt>{name}</dt>
                        <dd>{values[name] ?? '—'}</dd>
                    </div>
                ))}
            </dl>
        </section>
    );
}

interface Props {
    card: Card;
    expanded: boolean;
    error: boolean;
    retry: () => void;
}

export function CardDetails({ card, expanded, error, retry }: Props) {
    const type = [card.category?.name, card.subCategory?.name].filter(Boolean).join(' / ');
    return (
        <>
            <div className="graph-panel-body">
                {card.subtitle && <p>{card.subtitle}</p>}
                {!expanded &&
                    (error ? (
                        <button className="graph-action" type="button" onClick={retry}>
                            Повторить загрузку
                        </button>
                    ) : (
                        <p role="status">Загружаем карточку…</p>
                    ))}
                {expanded && (
                    <>
                        <dl>
                            {type && (
                                <div>
                                    <dt>Тип</dt>
                                    <dd>{type}</dd>
                                </div>
                            )}
                            {card.author && (
                                <div>
                                    <dt>Автор</dt>
                                    <dd>{card.author.name}</dd>
                                </div>
                            )}
                            <div>
                                <dt>Исходящие связи</dt>
                                <dd>{card.related?.length ?? 0}</dd>
                            </div>
                        </dl>
                        {!!card.tags?.length && (
                            <ul className="graph-tags" aria-label="Теги">
                                {card.tags.map((tag) => (
                                    <li key={tag.id}>{tag.name}</li>
                                ))}
                            </ul>
                        )}
                        {card.description && (
                            <section>
                                <h3>Описание</h3>
                                <div className="graph-description">
                                    <ReactMarkdown remarkPlugins={[remarkGfm]}>
                                        {card.description}
                                    </ReactMarkdown>
                                </div>
                            </section>
                        )}
                        <Stats
                            title="Характеристики"
                            attributes={card.attributes}
                            stats={card.category?.attributePattern?.attributes}
                        />
                        {card.complitedAttributePatterns?.map((pattern) => (
                            <Stats
                                key={pattern.id}
                                title={pattern.attributePattern?.name ?? 'Набор №' + pattern.id}
                                attributes={pattern.attributes}
                                stats={pattern.attributePattern?.attributes}
                            />
                        ))}
                    </>
                )}
            </div>
            <footer>
                <Link className="graph-action" to={'/card/' + card.id}>
                    Перейти на карточку <GraphIcon name="arrow" size={16} />
                </Link>
            </footer>
        </>
    );
}
