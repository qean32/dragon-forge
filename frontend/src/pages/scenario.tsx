import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { Layout } from '@/component/main';
import { DownloadJsonButton } from '@/component/ui';
import { NoFoundNotification, ConfirmModal, GraphIcon } from '@/component/widget';
import {
    ScenarioModal,
    ScenarioIcon,
    ChapterNav,
    ChapterEditor,
    ChapterCards,
} from '@/component/widget/page/scenario';
import { ChapterCreateModal } from '@/component/widget/page/scenario/chapter-modal';
import { ChapterRenameModal } from '@/component/widget/page/scenario/chapter-rename-modal';
import { ChapterAttachModal } from '@/component/widget/page/scenario/chapter-attach-modal';
import { ChapterDetachModal } from '@/component/widget/page/scenario/chapter-detach-modal';
import { handleRequest, toast_, toSafeFilename } from '@/lib/func';
import { useGetRequest, useScenario } from '@/lib/hook';
import type { Chapter, Scenario as ScenarioModel } from '@/model';
import { scenarioService } from '@/service';
import { useModal } from '@/store';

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
    const version = { id: scenario.id, revision: scenario.revision };

    const handleDelete = () => {
        open(ConfirmModal, {
            title: `Удалить сценарий "${details.title}"?`,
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
    };

    const handleEditScenario = () => {
        open(ScenarioModal, {
            scenarioId: scenario.id,
            onClose: close,
            onSuccess: () => {
                close();
                refetch();
            },
        });
    };

    const handleCreateChapter = () => {
        open(ChapterCreateModal, {
            version,
            onClose: close,
            onSuccess: () => {
                close();
                refetch();
            },
        });
    };

    const handleRenameChapter = (target: Chapter) => {
        open(ChapterRenameModal, {
            chapter: target,
            version,
            onClose: close,
            onSuccess: () => {
                close();
                refetch();
            },
        });
    };

    const handleAttach = () => {
        if (!chapter) return;
        open(ChapterAttachModal, {
            chapter,
            version,
            onClose: close,
            onSuccess: () => {
                close();
                refetch();
            },
        });
    };

    const handleDetach = (card: { id: number; name: string }) => {
        if (!chapter) return;
        open(ChapterDetachModal, {
            chapter,
            card,
            version,
            onClose: close,
            onSuccess: () => {
                close();
                refetch();
            },
        });
    };

    return (
        <main className="scenario-workspace">
            <header className="scenario-bar">
                <Link to="/scenarios" className="graph-square" aria-label="Все сценарии">
                    <GraphIcon name="back" />
                </Link>
                <h1 title={details.title}>{details.title}</h1>
                <button
                    type="button"
                    className="graph-square"
                    aria-label="Настройки сценария"
                    title="Настройки сценария"
                    disabled={disabled}
                    onClick={handleEditScenario}
                >
                    <ScenarioIcon name="edit" />
                </button>
                <div className="scenario-actions">
                    {conflict ? (
                        <button className="graph-action" type="button" onClick={refetch}>
                            Обновить сценарий
                        </button>
                    ) : busy ? (
                        <span role="status">Сохранение…</span>
                    ) : null}
                    {chapter && (
                        <button
                            type="button"
                            className="graph-square"
                            aria-expanded={showCards}
                            aria-controls={showCards ? 'chapter-cards' : undefined}
                            onClick={() => setShowCards(!showCards)}
                        >
                            <ScenarioIcon name="cards" />
                            Карточки <span>{chapter.cards?.length ?? 0}</span>
                        </button>
                    )}
                    <DownloadJsonButton
                        data={scenario}
                        filename={`${toSafeFilename(details.title, `scenario-${scenario.id}`)}-${scenario.id}`}
                        label="Скачать JSON"
                    />
                    <button
                        type="button"
                        className="graph-square"
                        aria-label="Удалить сценарий"
                        title="Удалить сценарий"
                        disabled={disabled}
                        onClick={handleDelete}
                    >
                        <ScenarioIcon name="trash" />
                    </button>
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
                            <button
                                type="button"
                                disabled={disabled}
                                className="graph-square"
                                aria-label="Изменить главу"
                                title="Изменить главу"
                                onClick={() => handleRenameChapter(chapter)}
                            >
                                <ScenarioIcon name="edit" size={16} />
                            </button>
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
                        <ScenarioIcon name="book" size={40} />
                        <h2>Начните с первой главы</h2>
                        {details.description && <p>{details.description}</p>}
                        <button
                            type="button"
                            className="graph-action"
                            disabled={disabled}
                            onClick={handleCreateChapter}
                        >
                            Создать первую главу
                        </button>
                    </section>
                )}

                {chapter && showCards && (
                    <ChapterCards
                        chapter={chapter}
                        disabled={disabled}
                        open={open}
                        onAttach={handleAttach}
                        onDetach={handleDetach}
                    />
                )}
            </div>
        </main>
    );
};
