import type { ComponentType, ReactNode } from 'react';
import type { ListResult } from '../../../bindings/dragonforge/pkg/service';
import { useDynamicPagination, type BaseParam } from '@/lib/hook';
import { IdType } from '@/model';
import { NoFoundNotification } from '../widget/notification';
import { Button } from '../ui/form/button';

interface Props<T extends IdType, P extends object> {
    className?: string;
    renderItem: (item: T) => ReactNode;
    fetchFn: (param: P & BaseParam) => Promise<ListResult<T>>;
    param: P & BaseParam;
    onTotal?: (count: number | null) => void;
    Loading: ComponentType;
    ErrorNotification: ComponentType<{ onRetry: () => void }>;
    EndNotification?: ComponentType;
}

export function DynamicPagination<T extends IdType, P extends object>(props: Props<T, P>) {
    // При смене фильтра сбрасываем смещение и игнорируем ответы для прежнего списка.
    return <PageList key={JSON.stringify(props.param)} {...props} />;
}

function PageList<T extends IdType, P extends object>({
    className,
    renderItem,
    fetchFn,
    param,
    onTotal,
    Loading,
    ErrorNotification,
    EndNotification,
}: Props<T, P>) {
    const { result, loading, end, next, error } = useDynamicPagination({ fn: fetchFn, param, onTotal });
    const empty = result.length === 0;

    if (empty && loading) return <Loading />;
    if (empty && !error) return <NoFoundNotification message="Ничего не найдено!" />;

    return (
        <>
            <ul className={className} aria-busy={loading}>
                {result.map((item) => {
                    const content = renderItem(item);
                    return content == null ? null : (
                        <li className="min-w-0" key={item.id}>
                            {content}
                        </li>
                    );
                })}
            </ul>
            {error && <ErrorNotification onRetry={next} />}
            {!end && !error && (
                <Button
                    type="button"
                    className="mt-5"
                    size="lg"
                    variant="secondary"
                    onClick={next}
                    disabled={loading}
                >
                    Дальше
                </Button>
            )}
            {end && EndNotification && <EndNotification />}
        </>
    );
}
