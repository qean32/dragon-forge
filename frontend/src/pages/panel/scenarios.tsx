import { Icon } from '@/assets/icon';
import { listAll } from '@/service/base.service';
import { ManagementList } from './management-list';
import { useCallback, useMemo } from 'react';
import { useMutationRequest, useDebounce } from '@/lib/hook';
import { handleRequest, toast_ } from '@/lib/func';
import type { ScenarioDetails } from '@/model';
import { modeEnum } from '@/config';
import * as React from 'react';
import { Layout } from '@/component/main';
import { PageHeader, Button, StatBadge, ControlledSearch } from '@/component/ui';
import { ConfirmModal } from '@/component/widget/modal';
import { RedactorScenarioModal } from '@/component/widget/page/panel/scenarios';
import { scenarioService } from '@/service/scenario.service';
import { useModal } from '@/store';

export const Scenarios = () => {
    const { open, close } = useModal();
    const refetch = useScenarioStore((state) => state.refetch);

    const [rawSearch, setRawSearch] = React.useState('');
    const search = useDebounce(rawSearch.trim(), 250);

    const {
        items: scenarios,
        loading,
        error,
        actions: { refetch: retry, deleteItem, pushItem, updateItem },
    } = useMutationRequest(() => listAll((p) => scenarioService.list({ ...p, search })));

    const totalChapters = useMemo(
        () => scenarios.reduce((acc, s) => acc + (s.chapterCount ?? 0), 0),
        [scenarios],
    );

    const handleCreate = useCallback(() => {
        open(RedactorScenarioModal, {
            mode: modeEnum.create,
            onSuccess: pushItem,
        });
    }, [open, pushItem]);

    const handleUpdate = useCallback(
        (scenario: ScenarioDetails) => {
            open(RedactorScenarioModal, {
                scenarioId: scenario.id,
                mode: modeEnum.update,
                onSuccess: updateItem,
            });
        },
        [open, updateItem],
    );

    const handleDelete = useCallback(
        (scenario: ScenarioDetails) => {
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
                    refetch();
                },
            });
        },
        [open, close, deleteItem, refetch],
    );

    return (
        <Layout
            breadcrumbs={[
                { label: 'Главная', href: '/' },
                { label: 'Сценарии', href: '/scenarios' },
            ]}
        >
            <PageHeader
                icon="book"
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
                retry={retry}
                Loading={ScenarioLoading}
                emptyMessage={
                    search ? 'По запросу «' + search + '» ничего не найдено' : undefined
                }
            >
                {(scenario) => (
                    <ScenarioCard
                        scenario={scenario}
                        onUpdate={handleUpdate}
                        onDelete={handleDelete}
                    />
                )}
            </ManagementList>
        </Layout>
    );
};
