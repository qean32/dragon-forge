import { memo, useCallback, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import type { ScenarioVersion, ApplyScenario } from '@/model';
import { useGetRequest, useMarkdown, type MarkdownProps } from '@/lib/hook';
import { type ParsedError, getDraft, type Format } from '@/lib/func';
import { scenarioService } from '@/service';
import { GraphIcon } from '@/component/widget/other/graph';
import { Icon } from '@/assets/icon';
import { Button } from '@/component/ui';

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
    const { result, error, loading, refetch } = useGetRequest({
        params: id,
        fetch: (chapterId) => scenarioService.content(version, chapterId),
        errcallback: (e) => {
            setMessage(e.message);
            if (e.code === 'Aborted' || e.code === 'NotFound') fail(e);
        },
    });

    const handleRetry = useCallback(() => refetch(), [refetch]);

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
                <Button type="button" variant="secondary" size="sm" onClick={handleRetry}>
                    Повторить загрузку
                </Button>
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

    const handleTakeServer = useCallback(() => {
        change(base);
        setComparing(false);
    }, [change, base, setComparing]);

    const handleContinueDraft = useCallback(() => {
        change(text);
        setComparing(false);
        setMode('write');
    }, [change, text, setComparing, setMode]);

    return (
        <section className="chapter-editor" aria-label="Редактор главы" onKeyDown={shortcut}>
            <div className="story-controls">
                <div role="group" aria-label="Режим редактора">
                    {modes.map(([key, label, icon]) => (
                        <Button
                            key={key}
                            type="button"
                            variant="ghost"
                            size="sm"
                            disabled={comparing}
                            aria-pressed={mode === key}
                            icon={<Icon name={icon} size={15} />}
                            onClick={() => setMode(key)}
                        >
                            {label}
                        </Button>
                    ))}
                </div>
                <Button
                    type="button"
                    variant="primary"
                    size="sm"
                    title="Сохранить (Ctrl+S)"
                    aria-keyshortcuts="Control+s Meta+s"
                    icon={<Icon name="save" size={16} />}
                    onClick={save}
                    disabled={!dirty || disabled || saving || comparing}
                >
                    Сохранить
                </Button>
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
                        <Button
                            type="button"
                            variant="secondary"
                            size="sm"
                            onClick={handleTakeServer}
                        >
                            Взять с сервера
                        </Button>
                        <Button
                            type="button"
                            variant="primary"
                            size="sm"
                            onClick={handleContinueDraft}
                        >
                            Продолжить с черновиком
                        </Button>
                    </div>
                </div>
            ) : (
                <div className="story-panes" data-mode={mode}>
                    {writing && (
                        <div className="story-source">
                            <div role="group" aria-label="Форматирование Markdown">
                                {formats.map(([kind, label, mark]) => (
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="sm"
                                        disabled={saving}
                                        key={kind}
                                        aria-label={label}
                                        title={label}
                                        icon={
                                            kind === 'link' ? (
                                                <GraphIcon name="link" size={15} />
                                            ) : undefined
                                        }
                                        onClick={() => format(kind)}
                                    >
                                        {kind === 'link' ? undefined : mark}
                                    </Button>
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
