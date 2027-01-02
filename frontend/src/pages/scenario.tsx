import { useCallback } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Icon } from '@/assets/icon';
import { Layout } from '@/component/main';
import { Button, DownloadJsonButton } from '@/component/ui';
import { ConfirmModal, ErrorNotification, NoFoundNotification } from '@/component/widget';
import {
    CardPickerModal,
    ChapterCards,
    ChapterEditor,
    ChapterNav,
    RedactorChapterModal,
    ScenarioModal,
} from '@/component/widget/page/scenario';
import { toast_, toSafeFilename } from '@/lib/func';
import { useBoolean, useGetRequest, useScenario } from '@/lib/hook';
import type { CardLink, Scenario as ScenarioModel } from '@/model';
import { scenarioService } from '@/service';
import { useModal } from '@/store';

export const Scenario = () => {
    const { id } = useParams();
    const scenarioId = Number(id);
    const valid = Number.isInteger(scenarioId) && scenarioId > 0 && scenarioId <= 2147483647;
    const { result, loading, error, refetch, requestId } = useGetRequest({
        fetch: scenarioService.get,
        params: scenarioId,
        enabled: valid,
    });

    if (valid && result?.id === scenarioId) {
        return <Workspace key={result.id + ':' + requestId} initial={result} refresh={refetch} />;
    }

    return (
        <Layout maxWidth="max-w-[1400px]">
            {!valid ? (
                <NoFoundNotification message="Сценарий не найден" />
            ) : error && !loading ? (
                <ErrorNotification message="Не удалось загрузить сценарий" onRetry={refetch} />
            ) : (
                <p role="status">Загружаем сценарий…</p>
            )}
        </Layout>
    );
};

function Workspace({ initial, refresh }: { initial: ScenarioModel; refresh: () => void }) {
    const navigate = useNavigate();
    const { open } = useModal();
    const { boolean: showCards, swap: toggleCards, off: hideCards } = useBoolean(true);
    const { scenario, chapters, chapter, select, apply, busy, conflict, fail, remove } = useScenario(initial);

    const handleDelete = () => {
        open(ConfirmModal, {
            title: `Удалить сценарий «${scenario.details.title}»?`,
            variant: 'danger',
            onConfirm: async () => {
                if (!(await remove())) return false;
                toast_('Сценарий удалён');
                navigate('/scenarios', { replace: true });
                return true;
            },
        });
    };

    const handleEditScenario = () => {
        open(ScenarioModal, {
            initial: scenario.details,
            submit: (details: ScenarioModel['details']) => apply({ type: 'details', details }),
        });
    };

    const handleCreateChapter = () => open(RedactorChapterModal, { apply });

    const handleRemoveChapter = () => {
        if (!chapter) return;
        open(ConfirmModal, {
            title: `Удалить главу «${chapter.title}» вместе с её текстом?`,
            variant: 'danger',
            onConfirm: () => apply({ type: 'remove', id: chapter.id }),
        });
    };

    const handleAttach = useCallback(() => {
        if (chapter) open(CardPickerModal, { chapter, apply });
    }, [open, chapter, apply]);

    const handleDetach = useCallback((card: CardLink) => {
        if (!chapter) return;
        open(ConfirmModal, {
            title: `Открепить «${card.name}» от главы «${chapter.title}»?`,
            confirmLabel: 'Открепить',
            description: 'Карточка останется в каталоге.',
            onConfirm: () => apply({ type: 'detach', id: chapter.id, cardId: card.id }),
        });
    }, [open, chapter, apply]);

    const details = scenario.details;
    const disabled = busy || conflict;

    return (
        <main className="scenario-workspace">
            <header className="scenario-bar">
                <Link to="/scenarios" className="graph-square" aria-label="Все сценарии">
                    <Icon name="back" />
                </Link>
                <h1 title={details.title}>{details.title}</h1>
                <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    aria-label="Настройки сценария"
                    title="Настройки сценария"
                    disabled={disabled}
                    icon={<Icon name="edit" />}
                    onClick={handleEditScenario}
                />
                <div className="scenario-actions">
                    {conflict ? (
                        <Button type="button" variant="primary" size="sm" onClick={refresh}>
                            Обновить сценарий
                        </Button>
                    ) : busy ? (
                        <span role="status">Сохранение…</span>
                    ) : null}
                    {chapter && (
                        <Button
                            type="button"
                            variant="secondary"
                            size="sm"
                            aria-expanded={showCards}
                            aria-controls={showCards ? 'chapter-cards' : undefined}
                            icon={<Icon name="cards" />}
                            onClick={toggleCards}
                        >
                            Карточки <span>{chapter.cards?.length ?? 0}</span>
                        </Button>
                    )}
                    <DownloadJsonButton
                        data={scenario}
                        filename={`${toSafeFilename(details.title, `scenario-${scenario.id}`)}-${scenario.id}`}
                        label="Скачать JSON"
                    />
                    <Button
                        type="button"
                        variant="danger"
                        size="sm"
                        aria-label="Удалить сценарий"
                        title="Удалить сценарий"
                        disabled={disabled}
                        icon={<Icon name="trash" />}
                        onClick={handleDelete}
                    />
                </div>
            </header>

            {conflict && (
                <p role="alert" className="scenario-conflict">
                    Сценарий изменился. Обновите данные для продолжения. Черновики останутся в этом окне.
                </p>
            )}

            <div className="scenario-layout">
                <ChapterNav
                    chapters={chapters}
                    active={chapter?.id}
                    select={select}
                    apply={apply}
                    disabled={disabled}
                    onCreate={handleCreateChapter}
                />

                {chapter ? (
                    <section className="chapter-work" aria-labelledby="chapter-name">
                        <header>
                            <span>Глава {chapter.position}</span>
                            <h2 id="chapter-name">{chapter.title}</h2>
                            <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                disabled={disabled}
                                aria-label="Изменить главу"
                                title="Изменить главу"
                                icon={<Icon name="edit" size={16} />}
                                onClick={() => open(RedactorChapterModal, { chapter, apply })}
                            />
                            <Button
                                variant="ghost"
                                size="sm"
                                disabled={disabled}
                                aria-label="Удалить главу"
                                title="Удалить главу"
                                icon={<Icon name="trash" size={16} />}
                                onClick={handleRemoveChapter}
                            />
                        </header>
                        <ChapterEditor
                            key={chapter.id}
                            version={scenario}
                            hideCards={hideCards}
                            id={chapter.id}
                            apply={apply}
                            disabled={disabled}
                            fail={fail}
                        />
                    </section>
                ) : (
                    <section className="chapter-empty">
                        <Icon name="book" size={40} />
                        <h2>Начните с первой главы</h2>
                        {details.description && <p>{details.description}</p>}
                        <Button
                            type="button"
                            variant="primary"
                            size="md"
                            disabled={disabled}
                            onClick={handleCreateChapter}
                        >
                            Создать первую главу
                        </Button>
                    </section>
                )}

                {chapter && showCards && (
                    <ChapterCards
                        chapter={chapter}
                        disabled={disabled}
                        onAttach={handleAttach}
                        onDetach={handleDetach}
                    />
                )}
            </div>
        </main>
    );
}
