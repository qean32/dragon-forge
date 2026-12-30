import type { ComponentType, ReactNode } from 'react';
import type { IdType } from '@/model';
import { ErrorNotification, NoFoundNotification } from '@/component/widget/notification';

interface Props<T extends IdType> {
    className: string;
    items: T[];
    loading: boolean;
    error: boolean;
    retry: () => void;
    Loading: ComponentType;
    emptyMessage?: string;
    children: (item: T) => ReactNode;
}

export function ManagementList<T extends IdType>({
    items,
    className,
    loading,
    error,
    retry,
    Loading,
    emptyMessage,
    children,
}: Props<T>) {
    if (loading)
        return (
            <div className={className}>
                <Loading />
            </div>
        );
    if (error) return <ErrorNotification message="Не удалось загрузить список" onRetry={retry} />;
    if (!items.length) return <NoFoundNotification message={emptyMessage} />;
    return (
        <ul className={className}>
            {items.map((item) => (
                <li key={item.id} className="min-w-0">
                    {children(item)}
                </li>
            ))}
        </ul>
    );
}
