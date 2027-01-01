import { Link } from 'react-router-dom';
import { Layout } from '@/component/main';
import { useMutationRequest } from '@/lib/hook';
import { categoryService } from '@/service';
import { NoFoundNotification } from '@/component/widget';

export const Hub = () => {
    const { items: categories = [], loading, error } = useMutationRequest(categoryService.list);
    return (
        <Layout
            maxWidth="max-w-[1320px]"
            breadcrumbs={[{ label: 'Главная', href: '/' }, { label: 'Создание' }]}
        >
            <section className="creation" aria-labelledby="create-title">
                <header>
                    <h1 id="create-title">Что создаём?</h1>
                    <p>Выберите тип контента, и мы поможем заполнить всё необходимое.</p>
                </header>
                <div className="creation-grid" aria-busy={loading}>
                    {loading
                        ? Array.from({ length: 8 }, (_, i) => (
                            <span key={i} aria-hidden="true" className="creation-tile animate-pulse" />
                        ))
                        : categories.map((c) => {
                            return (
                                <Link
                                    key={c.id}
                                    to={`/redactor-card/${encodeURIComponent(c.name)}/`}
                                    className="creation-tile"
                                >
                                    <div>
                                        <h2>{c.name}</h2>
                                        <p>{c.attributePattern?.name ?? 'Категория'}</p>
                                    </div>
                                </Link>
                            );
                        })}
                </div>
                {!loading && !categories.length && (
                    <NoFoundNotification
                        message={error ? 'Не удалось загрузить категории' : 'Нет доступных категорий'}
                    />
                )}
            </section>
        </Layout>
    );
};
