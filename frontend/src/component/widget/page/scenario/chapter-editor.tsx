import { memo, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import type { ScenarioVersion } from '@/model';
import type { ApplyScenario } from '@/model/scenario';
import { useGetRequest } from '@/lib/hook';
import type { ParsedError } from '@/lib/func';
import { getDraft } from '@/lib/func/scenario-drafts';
import { useMarkdown, type MarkdownProps } from '@/lib/hook/use-markdown';
import type { Format } from '@/lib/func/scenario';
import { scenarioService } from '@/service/scenario.service';
import { GraphIcon } from '../card-graph/graph-icon';
import { ScenarioIcon } from './scenario-icon';

interface Props {
    id: number;
    version: ScenarioVersion;
    apply: ApplyScenario;
    disabled: boolean;
    setCardsVisible: MarkdownProps['setCardsVisible'];
    fail: (e: ParsedError) => void;
}

export function ChapterEditor({ id, version, apply, disabled, fail, setCardsVisible }: Props) {
    const [message, setMessage] = useState('');
    // Переименование, перестановка и привязка карточек не заменяют текст активного редактора.
    const { result, error, loading, refetch } = useGetRequest({
        params: id,
        fetch: (chapterId) => scenarioService.content(version, chapterId),
        errcallback: (e) => {
            setMessage(e.message);
            if (e.code === 'Aborted' || e.code === 'NotFound') fail(e);
        },
    });
    if (loading)
        return (
            <p role="status" className="story-notice">
                Открываем главу…
            </p>
        );
    if (error || result === null)
        return (
            <div className="story-notice">
                <p role="alert">{message || 'Не удалось открыть главу'}</p>
                <button type="button" className="graph-square" onClick={refetch}>
                    Повторить загрузку
                </button>
                {getDraft(id) && (
                    <label>
                        Сохранённый в памяти черновик
                        <textarea readOnly value={getDraft(id)?.text} />
                    </label>
                )}
            </div>
        );
    return (
        <MarkdownEditor
            setCardsVisible={setCardsVisible}
            id={id}
            initial={result}
            apply={apply}
            disabled={disabled}
        />
    );
}

const Preview = memo(function Preview({ text }: { text: string }) {
    return (
        <article className="chapter-preview" aria-label="Предпросмотр Markdown" tabIndex={0}>
            {text ? (
                <ReactMarkdown
                    remarkPlugins={[remarkGfm]}
                    skipHtml
                    components={{
                        h1: ({ children }) => <h3>{children}</h3>,
                        h2: ({ children }) => <h4>{children}</h4>,
                        h3: ({ children }) => <h5>{children}</h5>,
                        h4: ({ children }) => <h6>{children}</h6>,
                        h5: ({ children }) => <h6>{children}</h6>,
                    }}
                >
                    {text}
                </ReactMarkdown>
            ) : (
                <p className="story-placeholder">Введите текст главы в редакторе.</p>
            )}
        </article>
    );
});

const modes = [
    ['write', 'Текст', 'edit'],
    ['split', 'Рядом', 'split'],
    ['view', 'Просмотр', 'eye'],
] as const;
const formats: [Format, string, string][] = [
    ['heading', 'Заголовок', 'H₂'],
    ['bold', 'Полужирный', 'B'],
    ['italic', 'Курсив', 'I'],
    ['list', 'Список', '☷'],
    ['quote', 'Цитата', '❞'],
    ['link', 'Ссылка', '↗'],
];

function MarkdownEditor(props: MarkdownProps) {
    const { disabled } = props;
    const {
        area,
        base,
        text,
        comparing,
        setComparing,
        mode,
        setMode,
        saving,
        preview,
        dirty,
        change,
        save,
        shortcut,
        format,
        words,
    } = useMarkdown(props);
    const writing = mode !== 'view' && !comparing;
    return (
        <section className="chapter-editor" aria-label="Редактор главы" onKeyDown={shortcut}>
            <div className="story-controls">
                <div role="group" aria-label="Режим редактора">
                    {modes.map(([key, label, icon]) => (
                        <button
                            type="button"
                            key={key}
                            disabled={comparing}
                            aria-pressed={mode === key}
                            onClick={() => setMode(key)}
                        >
                            <ScenarioIcon name={icon} size={15} />
                            {label}
                        </button>
                    ))}
                </div>
                <button
                    className="graph-action"
                    type="button"
                    title="Сохранить (Ctrl+S)"
                    aria-keyshortcuts="Control+s Meta+s"
                    onClick={save}
                    disabled={!dirty || disabled || saving || comparing}
                >
                    <ScenarioIcon name="save" size={16} />
                    Сохранить
                </button>
            </div>
            {comparing ? (
                <div className="draft-review">
                    <p role="alert">Текст на сервере изменился. Выберите версию для дальнейшей работы.</p>
                    <label>
                        На сервере
                        <textarea readOnly value={base} />
                    </label>
                    <label>
                        Ваш черновик
                        <textarea readOnly value={text} />
                    </label>
                    <div>
                        <button
                            type="button"
                            className="graph-square"
                            onClick={() => {
                                change(base);
                                setComparing(false);
                            }}
                        >
                            Взять с сервера
                        </button>
                        <button
                            type="button"
                            className="graph-action"
                            onClick={() => {
                                change(text);
                                setComparing(false);
                                setMode('write');
                            }}
                        >
                            Продолжить с черновиком
                        </button>
                    </div>
                </div>
            ) : (
                <div className="story-panes" data-mode={mode}>
                    {writing && (
                        <div className="story-source">
                            <div role="group" aria-label="Форматирование Markdown">
                                {formats.map(([kind, label, mark]) => (
                                    <button
                                        type="button"
                                        disabled={saving}
                                        key={kind}
                                        aria-label={label}
                                        title={label}
                                        onClick={() => format(kind)}
                                    >
                                        {kind === 'link' ? <GraphIcon name="link" size={15} /> : mark}
                                    </button>
                                ))}
                            </div>
                            <textarea
                                ref={area}
                                aria-label="Текст главы в Markdown"
                                aria-describedby="chapter-state"
                                placeholder="Начните писать в Markdown…"
                                value={text}
                                readOnly={saving}
                                onChange={(event) => change(event.target.value)}
                            />
                        </div>
                    )}
                    {mode !== 'write' && <Preview text={preview} />}
                </div>
            )}
            <footer>
                <span id="chapter-state" role="status">
                    {saving ? 'Сохранение…' : dirty ? 'Черновик · не сохранён на сервере' : 'Сохранено'}
                </span>
                <span>Markdown · {words} сл.</span>
            </footer>
        </section>
    );
}
