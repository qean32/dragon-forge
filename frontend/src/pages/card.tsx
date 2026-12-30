import { useCallback } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Card as CardItem, DownloadJsonButton, GalleryCard, Slider } from '@/component/ui';
import { GraphIcon } from '@/component/widget/card-graph/graph-icon';
import { Layout } from '@/component/core';
import { Credits, Description, Header, Stats, CardAttributes, LeftSide } from '@/component/widget/card';
import { Comments } from '@/component/widget/page/card/comment';
import { ConfirmModal, NoFoundNotification } from '@/component/widget';
import type { Card as CardModel } from '@/model';
import { cardService } from '@/service';
import { useGetRequest } from '@/lib/hook';
import { handleRequest, toast_, toSafeFilename } from '@/lib/func';
import { useModal } from '@/store';

export const Card = () => {
    const { id } = useParams();
    const cardId = Number(id);
    const navigate = useNavigate();
    const { open, close } = useModal();

    const { result: card, loading } = useGetRequest<{ id: number }, CardModel>({
        fetch: (d) => cardService.get(d.id),
        params: { id: cardId },
    });

    const handleDelete = useCallback(() => {
        if (!card) return;

        open(ConfirmModal, {
            title: `Удалить карточку "${card.name}"?`,
            variant: 'danger',
            onConfirm: async () => {
                await handleRequest({
                    data: { id: card.id },
                    fetch: (d) => cardService.delete(d.id),
                    callback: () => {
                        toast_('Карточка удалена');
                        close();
                        navigate('/catalog');
                    },
                });
            },
        });
    }, [card, open, close, navigate]);

    if (loading) {
        return (
            <Layout maxWidth="max-w-[1400px]">
                <div className="h-96 animate-pulse rounded-xl bg-dark-card" />
            </Layout>
        );
    }

    if (!card) {
        return <NoFoundNotification message="Карточка не найдена" />;
    }

    return (
        <Layout
            maxWidth="max-w-[1400px]"
            breadcrumbs={[
                { label: 'Главная', href: '/' },
                { label: card.category?.name ?? 'Карточки', href: '/cards' },
                { label: card.name },
            ]}
        >
            <div className="grid grid-cols-1 gap-6 min-[900px]:grid-cols-[260px_1fr] min-[900px]:gap-8 2xl:grid-cols-[320px_1fr] 2xl:gap-10">
                <LeftSide card={card} onDelete={handleDelete} />

                <div className="flex min-w-0 flex-col gap-6">
                    <Header data={card} />
                    <div className="flex flex-wrap items-center gap-3">
                        <Link
                            to={`/card/${card.id}/graph`}
                            className="inline-flex items-center gap-2 rounded-lg bg-dragon px-4 py-2 text-sm hover:bg-dragon-hover"
                        >
                            <GraphIcon name="graph" size={17} />
                            Карта связей
                        </Link>
                        <DownloadJsonButton
                            data={card}
                            filename={`${toSafeFilename(card.name, `card-${card.id}`)}-${card.id}`}
                            label="Скачать JSON"
                        />
                    </div>

                    <Stats tags={card.tags ?? []} />

                    <Description description={card.description} />

                    <CardAttributes
                        attributes={card.attributes}
                        attributePattern={card.category?.attributePattern}
                        compiledPatterns={card.complitedAttributePatterns}
                    />

                    {card.gallery?.length ? (
                        <Slider title="Галерея">
                            {card.gallery.map((image, index) => (
                                <GalleryCard
                                    key={`${index}-${image}`}
                                    image={image}
                                    alt={`${card.name} - ${index + 1}`}
                                />
                            ))}
                        </Slider>
                    ) : null}

                    {card.related?.length ? (
                        <Slider title="Связанное">
                            {card.related.map((item) => (
                                <CardItem key={item.id} data={item} variant="slider" />
                            ))}
                        </Slider>
                    ) : null}

                    {card.author && <Credits author={card.author} />}

                    <Comments key={card.id} cardId={card.id} initialComments={card.comments} />
                </div>
            </div>
        </Layout>
    );
};
