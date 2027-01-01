import { Icon } from '@/assets/icon';
import { listAll, scenarioService } from '@/service';
import { ManagementList } from './management-list';
import { useCallback, useMemo, useState } from 'react';
import { useMutationRequest, useDebounce } from '@/lib/hook';
import { handleRequest, toast_ } from '@/lib/func';
import type { Scenario } from '@/model';
import { modeEnum } from '@/config';
import { Layout } from '@/component/main';
import { PageHeader, Button, StatBadge, ControlledSearch } from '@/component/ui';
import { CardSkeleton, ConfirmModal } from '@/component/widget';
import { ScenarioItem, RedactorScenarioModal } from '@/component/widget/page/panel/scenarios';
import { useModal } from '@/store';

export default function Scenarios() {
    const { open, close } = useModal();
    // useScenarioStore отсутствует. Список обновляет useMutationRequest.
    // const refetch = useScenarioStore((state) => state.refetch);

    const [rawSearch, setRawSearch] = useState('');
    const search = useDebounce(rawSearch.trim(), 250);

    const {
        items: scenarios,
        loading,
        error,
        actions: { refetch, deleteItem, pushItem, updateItem },
    } = useMutationRequest(
        (query) => listAll((p) => scenarioService.list({ ...p, search: query })),
        search,
    );

    const totalChapters = useMemo(
        () => scenarios.reduce((acc, s) => acc + (s.chapterCount ?? 0), 0),
        [scenarios],
    );

    const handleCreate = useCallback(() => {
        open(RedactorScenarioModal, {
            mode: modeEnum.create,
            onSuccess: search ? refetch : pushItem,
        });
    }, [open, pushItem, refetch, search]);

    const handleUpdate = useCallback(
        (scenario: Scenario) => {
            open(RedactorScenarioModal, {
                scenarioId: scenario.id,
                mode: modeEnum.update,
                onSuccess: search ? refetch : updateItem,
            });
        },
        [open, updateItem, refetch, search],
    );

    const handleDelete = useCallback(
        (scenario: Scenario) => {
            open(ConfirmModal, {
                title: `Удалить сценарий "${scenario.details.title}"?`,
                variant: 'danger',
                onConfirm: async () => {
                    await handleRequest({
                        data: { id: scenario.id, revision: scenario.revision },
                        fetch: (d) => scenarioService.remove(d),
                        callback: () => {
                            deleteItem(scenario);
                            toast_('Сценарий удалён');
                        },
                    });
                    close();
                },
            });
        },
        [open, close, deleteItem],
    );

    return (
        <Layout
            breadcrumbs={[
                { label: 'Главная', href: '/' },
                { label: 'Сценарии', href: '/scenarios' },
            ]}
        >
            <PageHeader
                title="Сценарии"
                description="Управление сценариями: создание, редактирование и удаление."
                actions={
                    <div className="flex flex-wrap items-center gap-2">
                        <Button icon={<Icon name="plus" />} onClick={handleCreate}>
                            Добавить сценарий
                        </Button>
                        <StatBadge label="Сценариев" value={scenarios.length} />
                        <StatBadge label="Глав" value={totalChapters} />
                    </div>
                }
            />

            <div className="mt-4">
                <ControlledSearch
                    value={rawSearch}
                    setValue={setRawSearch}
                    placeholder="Поиск по названию"
                />
            </div>

            <ManagementList
                className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3"
                items={scenarios}
                loading={loading}
                error={error}
                retry={refetch}
                // Loading={ScenarioLoading} — компонент отсутствует, используем общий скелетон.
                Loading={CardSkeleton}
                emptyMessage={
                    search ? 'По запросу «' + search + '» ничего не найдено' : undefined
                }
            >
                {(scenario) => (
                    <ScenarioItem
                        scenario={scenario}
                        onUpdate={handleUpdate}
                        onDelete={handleDelete}
                    />
                )}
            </ManagementList>
        </Layout>
    );
}
