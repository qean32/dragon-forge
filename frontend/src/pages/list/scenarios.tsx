import * as React from 'react';
import { useNavigate } from 'react-router-dom';
import { Layout } from '@/component/core';
import {
    Button,
    ControlledSearch,
    PageHeader,
    StatBadge,
    ScenarioCard,
} from '@/component/ui';
import { ManagementList } from './management-list';
import { useGetRequest, useDebounce, useLocalFilter } from '@/lib/hook';
import { handleRequest } from '@/lib/func';
import { scenarioService } from '@/service/scenario.service';
import { GraphIcon } from '@/component/widget/card-graph/graph-icon';
import type { ScenarioDetails } from '@/model';

interface ScenarioOption {
    value: number;
    label: string;
    scenario: ScenarioDetails;
}

const take = 18;

export default function Scenarios() {
    const navigate = useNavigate();
    const [query, setQuery] = React.useState('');
    const [skip, setSkip] = React.useState(0);
    const [creating, setCreating] = React.useState(false);
    const [message, setMessage] = React.useState('');
    const [busy, setBusy] = React.useState(false);
    const search = useDebounce(query.trim(), 250);

    const { loading, error, result, refetch } = useGetRequest({
        fetch: scenarioService.list,
        params: { skip, take, search },
    });

    const scenarios = result?.data ?? [];
    const total = result?.total ?? 0;

    const options = React.useMemo<ScenarioOption[]>(
        () => scenarios.map((s) => ({ value: s.id, label: s.details.title, scenario: s })),
        [scenarios],
    );

    const { filtered: filteredOptions } = useLocalFilter<ScenarioOption>({
        options,
        query: search,
        rank: true,
        getSearchText: (o) => o.label,
    });

    const filtered = React.useMemo(
        () => filteredOptions.map((o) => o.scenario),
        [filteredOptions],
    );

    async function create(data: ScenarioDetails) {
        setBusy(true);
        await handleRequest({
            data,
            fetch: scenarioService.create,
            errcallback: (e) => setMessage(e.message),
            callback: (s) => navigate('/scenarios/' + s.id),
        });
        setBusy(false);
    }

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
                description="Управление сценариями: создание, поиск и переход к главам."
                actions={
                    <>
                        <Button
                            icon={<GraphIcon name="plus" />}
                            onClick={() => {
                                setMessage('');
                                setCreating(true);
                            }}
                        >
                            Новый сценарий
                        </Button>
                        <StatBadge label="Сценариев" value={filtered.length} />
                    </>
                }
            />

            <div className="mt-4">
                <ControlledSearch
                    value={query}
                    setValue={(v) => {
                        setQuery(v);
                        setSkip(0);
                    }}
                    placeholder="Поиск по названию"
                />
            </div>

            <ManagementList
                className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3"
                items={filtered}
                loading={loading}
                error={error}
                retry={refetch}
                Loading={ScenarioLoading}
                emptyMessage={
                    search ? 'По запросу «' + search + '» ничего не найдено' : undefined
                }
            >
                {(scenario) => <ScenarioCard scenario={scenario} />}
            </ManagementList>

            {total > take && (
                <nav aria-label="Страницы сценариев" className="graph-pages">
                    <button
                        className="graph-square"
                        type="button"
                        disabled={!skip}
                        onClick={() => setSkip(skip - take)}
                    >
                        Назад
                    </button>
                    {skip / take + 1} / {Math.ceil(total / take)}
                    <button
                        className="graph-square"
                        type="button"
                        disabled={skip + take >= total}
                        onClick={() => setSkip(skip + take)}
                    >
                        Далее
                    </button>
                </nav>
            )}

            {creating && (
                <ScenarioForm
                    kind="scenario"
                    busy={busy}
                    error={message}
                    close={() => setCreating(false)}
                    submit={create}
                />
            )}
        </Layout>
    );
}
