import * as React from 'react';
import { useNavigate } from 'react-router-dom';
import { Layout } from '@/component/core';
import {
    Button,
    ControlledSearch,
    PageHeader,
    StatBadge,
} from '@/component/ui';
import { ManagementList } from './management-list';
import { useGetRequest, useDebounce, useLocalFilter } from '@/lib/hook';
import { handleRequest } from '@/lib/func';
import { dialogueService } from '@/service/dialogue.service';
import { DetailsForm } from '@/component/widget/dialogue/details-form';
import { DialogueCard } from '@/component/ui';
import { DialogueLoading } from '@/component/widget/dialogue';
import { GraphIcon } from '@/component/widget/card-graph/graph-icon';
import type { DialogueDetails } from '@/model';

interface DialogueOption {
    value: number;
    label: string;
    dialogue: DialogueDetails;
}

const take = 18;

export default function Dialogues() {
    const navigate = useNavigate();
    const [query, setQuery] = React.useState('');
    const [skip, setSkip] = React.useState(0);
    const [creating, setCreating] = React.useState(false);
    const [message, setMessage] = React.useState('');
    const [busy, setBusy] = React.useState(false);
    const search = useDebounce(query.trim(), 250);

    const { loading, error, result, refetch } = useGetRequest({
        fetch: dialogueService.list,
        params: { skip, take, search },
    });

    const dialogues = result?.data ?? [];
    const total = result?.total ?? 0;

    const options = React.useMemo<DialogueOption[]>(
        () => dialogues.map((d) => ({ value: d.id, label: d.details.title, dialogue: d })),
        [dialogues],
    );

    const { filtered: filteredOptions } = useLocalFilter<DialogueOption>({
        options,
        query: search,
        rank: true,
        getSearchText: (o) => o.label,
    });

    const filtered = React.useMemo(
        () => filteredOptions.map((o) => o.dialogue),
        [filteredOptions],
    );

    async function create(data: DialogueDetails) {
        setBusy(true);
        await handleRequest({
            data,
            fetch: dialogueService.create,
            errcallback: (e) => setMessage(e.message),
            callback: (d) => navigate('/dialogues/' + d.id),
        });
        setBusy(false);
    }

    return (
        <Layout
            breadcrumbs={[
                { label: 'Главная', href: '/' },
                { label: 'Диалоги', href: '/dialogues' },
            ]}
        >
            <PageHeader
                icon="chat"
                title="Диалоги"
                description="Управление диалогами: создание, поиск и переход к репликам."
                actions={
                    <>
                        <Button
                            icon={<GraphIcon name="plus" />}
                            onClick={() => {
                                setMessage('');
                                setCreating(true);
                            }}
                        >
                            Новый диалог
                        </Button>
                        <StatBadge label="Диалогов" value={filtered.length} />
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
                Loading={DialogueLoading}
                emptyMessage={
                    search ? 'По запросу «' + search + '» ничего не найдено' : undefined
                }
            >
                {(dialogue) => <DialogueCard dialogue={dialogue} />}
            </ManagementList>

            {total > take && (
                <nav aria-label="Страницы диалогов" className="graph-pages">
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
                <DetailsForm
                    error={message}
                    busy={busy}
                    close={() => setCreating(false)}
                    submit={create}
                />
            )}
        </Layout>
    );
}
