import { useCallback, useMemo, useState } from 'react';
import { Layout, DynamicPagination } from '@/component/main';
import type { User } from '@/model';
import { userService } from '@/service';
import { ErrorNotification, UsersLoading } from '@/component/widget';
import { ControlledSearch, PageHeader } from '@/component/ui';
import { UserItem } from '@/component/widget/page/panel/community';
import { useDebounce } from '@/lib/hook';

const take = 10;

export const Community = () => {
    const [rawSearch, setRawSearch] = useState('');
    const search = useDebounce(rawSearch);

    const param = useMemo(
        () => ({
            search: search.trim(),
            skip: 0,
            take,
        }),
        [search],
    );

    const handleSearch = useCallback((value: string) => {
        setRawSearch(value);
    }, []);

    const renderCard = useCallback((user: User) => <UserItem user={user} />, []);

    const renderError = useCallback(
        ({ onRetry }: { onRetry: () => void }) => (
            <ErrorNotification
                onRetry={onRetry}
                title="Пользователи"
                message="Не удалось загрузить пользователей"
            />
        ),
        [],
    );

    return (
        <Layout breadcrumbs={[{ label: 'Главная', href: '/' }, { label: 'Пользователи' }]}>
            <PageHeader
                title="Пользователи"
                description="Список зарегистрированных пользователей. Используйте поиск для фильтрации."
            />

            <div className="mt-4">
                <ControlledSearch
                    value={rawSearch}
                    setValue={handleSearch}
                    placeholder="Поиск по имени или email"
                />
            </div>

            <DynamicPagination<
                User,
                {
                    search?: string;
                }
            >
                ErrorNotification={renderError}
                Loading={UsersLoading}
                className="mt-6 grid grid-cols-1 gap-4 transition duration-1000 sm:grid-cols-2 xl:grid-cols-3"
                fetchFn={userService.list}
                param={param}
                renderItem={renderCard}
            />
        </Layout>
    );
};
