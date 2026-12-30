import React from 'react';

const SKELETON_COUNT = 10;
const SKELETON_ITEMS = Array.from({ length: SKELETON_COUNT }, (_, i) => i);

export const CatalogLoading: React.FC = () => {
    return (
        <div
            role="status"
            aria-busy="true"
            aria-label="Загрузка каталога"
            className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:gap-5 min-[900px]:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6"
        >
            {SKELETON_ITEMS.map((i) => (
                <div key={i} aria-hidden="true" className="animate-pulse">
                    <div className="mb-3 aspect-2/3 w-full rounded-xl bg-dark-sm" />
                    <div className="h-14">
                        <div className="h-4 w-4/5 rounded bg-dark-sm" />
                        <div className="mt-2 h-3 w-3/5 rounded bg-dark-sm" />
                    </div>
                </div>
            ))}
        </div>
    );
};
