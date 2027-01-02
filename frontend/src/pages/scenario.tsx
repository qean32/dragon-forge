import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { Layout } from '@/component/main';
import { DownloadJsonButton, Button } from '@/component/ui';
import { NoFoundNotification, ConfirmModal } from '@/component/widget';
import {
    ChapterNav,
    ChapterEditor,
    ChapterCards,
} from '@/component/widget/page/scenario';
import { handleRequest, toast_, toSafeFilename } from '@/lib/func';
import { useGetRequest, useScenario } from '@/lib/hook';
import type { Chapter, Scenario as ScenarioModel } from '@/model';
import { scenarioService } from '@/service';
import { useModal } from '@/store';
import {
    ScenarioModal,
    RedactorChapterModal,
    CardPickerModal,
} from '@/component/widget/page/scenario';
import { Icon } from '@/assets/icon';

export const Scenario = () => {
    const { id } = useParams();
    const scenarioId = Number(id);
    const navigate = useNavigate();
    const { open, close } = useModal();
    const [params, setParams] = useSearchParams();
    const [showCards, setShowCards] = useState(true);

    const {
        result: scenario,
        loading,
        refetch,
    } = useGetRequest<{ id: number }, ScenarioModel>({
        fetch: (d) => scenarioService.get(d.id),
        params: { id: scenarioId },
    });

    const {
        chapters,
        chapter,
        select,
        apply,
        busy,
        conflict,
        fail,
    } = useScenario(scenario ?? ({} as ScenarioModel), Number(params.get('chapter')));

    const activeId = chapter?.id;

    useEffect(() => {
        if (activeId && String(activeId) !== params.get('chapter'))
            setParams({ chapter: String(activeId) }, { replace: true });
        if (!activeId && params.has('chapter')) setParams({}, { replace: true });
    }, [activeId, params, setParams]);

    const handleDelete = useCallback(() => {
        if (!scenario) return;
        open(ConfirmModal, {
            title: `Удалить сценарий "${scenario.details.title}"?`,
            variant: 'danger',
            onConfirm: async () => {
                await handleRequest({
                    data: { id: scenario.id, revision: scenario.revision },
                    fetch: (d) => scenarioService.remove(d),
                    callback: () => {
                        toast_('Сценарий удалён');
                        close();
                        navigate('/scenarios');
                    },
                });
            },
        });
    }, [open, close, navigate, scenario]);

    const handleEditScenario = useCallback(() => {
        if (!scenario) return;
        open(ScenarioModal, {
            scenarioId: scenario.id,
            onClose: close,
            onSuccess: () => {
                close();
                refetch();
            },
        });
    }, [open, close, refetch, scenario]);

    const handleCreateChapter = useCallback(() => {
        if (!scenario) return;
        open(RedactorChapterModal, {
            version: { id: scenario.id, revision: scenario.revision },
            onClose: close,
            onSuccess: () => {
                close();
                refetch();
            },
        });
    }, [open, close, refetch, scenario]);

    const handleUpdateChapter = useCallback(
        (target: Chapter) => {
            if (!scenario) return;
            open(RedactorChapterModal, {
                chapter: target,
                version: { id: scenario.id, revision: scenario.revision },
                onClose: close,
                onSuccess: () => {
                    close();
                    refetch();
                },
            });
        },
        [open, close, refetch, scenario],
    );

    const handleAttach = useCallback(() => {
        if (!scenario || !chapter) return;
        open(CardPickerModal, {
            chapter,
            apply,
            onClose: close,
            onConfirm: () => {
                close();
                refetch();
            },
        });
    }, [open, close, refetch, scenario, chapter, apply]);

    const handleDetach = useCallback(() => { }, []);

    const handleRefetch = useCallback(() => refetch(), [refetch]);

    const handleToggleCards = useCallback(() => setShowCards((v) => !v), []);

    if (loading) {
        return (
            <Layout maxWidth="max-w-[1400px]">
                <div className="h-96 animate-pulse rounded-xl bg-dark-card" />
            </Layout>
        );
    }

    if (!scenario) {
        return <NoFoundNotification message="Сценарий не найден" />;
    }

    const details = scenario.details;
    const disabled = busy || conflict;

    console.log(scenario)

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
                        <Button type="button" variant="primary" size="sm" onClick={handleRefetch}>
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
                            onClick={handleToggleCards}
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
                    chapters={scenario.chapters ?? []}
                    active={activeId}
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
                                onClick={() => handleUpdateChapter(chapter)}
                            />
                        </header>
                        <ChapterEditor
                            key={chapter.id}
                            version={scenario}
                            setCardsVisible={setShowCards}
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
};
