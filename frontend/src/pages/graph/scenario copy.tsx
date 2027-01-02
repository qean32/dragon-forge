// import { useEffect, useState } from 'react';
// import { Link, useParams, useSearchParams } from 'react-router-dom';
// import { useGetRequest } from '@/lib/hook';
// import { useScenario } from '@/lib/hook/use-scenario';
// import { scenarioService } from '@/service/scenario.service';
// import type { Scenario } from '@/model';
// import '@/style/custom/card-graph.css';
// import '@/style/custom/dialogue.css';
// import '@/style/custom/scenario.css';
// import { GraphIcon, EditorDialog } from '@/component/widget';
// import { ScenarioForm } from '@/component/widget/page/panel/scenarios';
// import { ScenarioIcon, ChapterNav, ChapterEditor, ChapterCards, CardPicker, ChapterForm } from '@/component/widget/page/scenario';

// function Workspace({ initial, reload }: { initial: Scenario; reload: () => void }) {
//     const [params, setParams] = useSearchParams();
//     const { scenario, chapters, chapter, open, modal, select, apply, remove, busy, conflict, error, fail } =
//         useScenario(initial, Number(params.get('chapter')));
//     const [showCards, setShowCards] = useState(true);
//     const activeId = chapter?.id;
//     useEffect(() => {
//         if (activeId && String(activeId) !== params.get('chapter'))
//             setParams({ chapter: String(activeId) }, { replace: true });
//         if (!activeId && params.has('chapter')) setParams({}, { replace: true });
//     }, [activeId, params, setParams]);
//     const disabled = busy || conflict;
//     const form = {
//         busy,
//         close: () => open(null),
//         conflict,
//         conflictMessage: 'Закройте окно и обновите сценарий.',
//         error,
//     };
//     return (
//         <main className="scenario-workspace">
//             <header className="scenario-bar">
//                 <Link to="/scenarios" className="graph-square" aria-label="Все сценарии">
//                     <GraphIcon name="back" />
//                 </Link>
//                 <h1 title={scenario.details.title}>{scenario.details.title}</h1>
//                 <button
//                     type="button"
//                     className="graph-square"
//                     aria-label="Настройки сценария"
//                     title="Настройки сценария"
//                     disabled={disabled}
//                     onClick={() => open({ type: 'details' })}
//                 >
//                     <ScenarioIcon name="edit" />
//                 </button>
//                 <div className="scenario-actions">
//                     {conflict ? (
//                         <button className="graph-action" type="button" onClick={reload}>
//                             Обновить сценарий
//                         </button>
//                     ) : busy ? (
//                         <span role="status">Сохранение…</span>
//                     ) : null}
//                     {chapter && (
//                         <button
//                             type="button"
//                             className="graph-square"
//                             aria-expanded={showCards}
//                             aria-controls={showCards ? 'chapter-cards' : undefined}
//                             onClick={() => setShowCards(!showCards)}
//                         >
//                             <ScenarioIcon name="cards" />
//                             Карточки <span>{chapter.cards?.length ?? 0}</span>
//                         </button>
//                     )}
//                 </div>
//             </header>
//             {conflict && (
//                 <p role="alert" className="scenario-conflict">
//                     Сценарий изменился. Обновите данные для продолжения. Черновики останутся в этом окне.
//                 </p>
//             )}
//             <div className="scenario-layout">
//                 <ChapterNav
//                     chapters={chapters}
//                     active={activeId}
//                     select={select}
//                     open={open}
//                     apply={apply}
//                     disabled={disabled}
//                 />
//                 {chapter ? (
//                     <section className="chapter-work" aria-labelledby="chapter-name">
//                         <header>
//                             <span>Глава {chapter.position}</span>
//                             <h2 id="chapter-name">{chapter.title}</h2>
//                             <button
//                                 type="button"
//                                 disabled={disabled}
//                                 className="graph-square"
//                                 aria-label="Изменить главу"
//                                 title="Изменить главу"
//                                 onClick={() => open({ type: 'rename' })}
//                             >
//                                 <ScenarioIcon name="edit" size={16} />
//                             </button>
//                         </header>
//                         <ChapterEditor
//                             key={chapter.id}
//                             version={scenario}
//                             setCardsVisible={setShowCards}
//                             id={chapter.id}
//                             apply={apply}
//                             disabled={disabled}
//                             fail={fail}
//                         />
//                     </section>
//                 ) : (
//                     <section className="chapter-empty">
//                         <ScenarioIcon name="book" size={40} />
//                         <h2>Начните с первой главы</h2>
//                         {scenario.details.description && <p>{scenario.details.description}</p>}
//                         <button
//                             type="button"
//                             className="graph-action"
//                             disabled={disabled}
//                             onClick={() => open({ type: 'add' })}
//                         >
//                             Создать первую главу
//                         </button>
//                     </section>
//                 )}
//                 {chapter && showCards && <ChapterCards chapter={chapter} disabled={disabled} />}
//             </div>
//             {modal?.type === 'details' && (
//                 <ChapterForm
//                     {...form}
//                     kind="scenario"
//                     initial={scenario.details}
//                     submit={(details) => apply({ type: 'details', details })}
//                     remove={remove}
//                 />
//             )}
//             {modal?.type === 'add' && (
//                 <ChapterForm
//                     {...form}
//                     kind="chapter"
//                     submit={({ title }) => apply({ type: 'add', title })}
//                 />
//             )}
//             {modal?.type === 'rename' && chapter && (
//                 <ChapterForm
//                     {...form}
//                     kind="chapter"
//                     initial={{ title: chapter.title, description: '' }}
//                     submit={({ title }) => apply({ type: 'rename', title, id: chapter.id })}
//                     remove={() => apply({ type: 'remove', id: chapter.id })}
//                 />
//             )}
//             {modal?.type === 'attach' && chapter && <CardPicker {...form} chapter={chapter} apply={apply} />}
//             {modal?.type === 'detach' && chapter && (
//                 <EditorDialog
//                     {...form}
//                     title="Открепить карточку?"
//                     accept="Открепить"
//                     submit={() => apply({ type: 'detach', id: chapter.id, cardId: modal.card.id })}
//                 >
//                     <p>«{modal.card.name}» останется в каталоге и в других главах.</p>
//                 </EditorDialog>
//             )}
//         </main>
//     );
// }

// function LoadScenario({ id }: { id: number }) {
//     const valid = Number.isInteger(id) && id > 0 && id <= 2147483647;
//     const { result, loading, refetch } = useGetRequest({
//         fetch: scenarioService.get,
//         params: id,
//         enabled: valid,
//     });
//     if (result) return <Workspace key={result.revision} initial={result} reload={refetch} />;
//     return (
//         <main className="dialogue-list">
//             <h1>Сценарий</h1>
//             {loading ? (
//                 <p role="status">Загружаем сценарий…</p>
//             ) : (
//                 <>
//                     <p role="alert">Сценарий недоступен</p>
//                     {valid && (
//                         <button type="button" className="graph-action" onClick={refetch}>
//                             Повторить загрузку
//                         </button>
//                     )}
//                     <Link to="/scenarios">Все сценарии</Link>
//                 </>
//             )}
//         </main>
//     );
// }

// export default function ScenarioPage() {
//     const { id } = useParams();
//     return <LoadScenario key={id} id={Number(id)} />;
// }
