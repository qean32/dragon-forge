import React from 'react';
import { Link } from 'react-router-dom';
import { Media, Title } from '@/component/ui';
import { nameProject, slogan } from '@/config';
import darkAngel from '@/assets/picture/dark-angel.jpg';

const STATS = [
    { value: '9 639', label: 'наработок' },
    { value: '2 400+', label: 'участников команды' },
    { value: '120', label: 'миров в разработке' },
] as const;

export const MainBanner: React.FC = () => {
    return (
        <section
            className="relative isolate overflow-hidden bg-darkness"
            aria-labelledby="main-banner-heading"
        >
            <div className="absolute inset-0">
                <Media src={darkAngel} alt="" priority />
            </div>
            <div className="absolute inset-0 z-0 bg-dark/70" aria-hidden="true" />
            <div
                className="absolute inset-0 z-0 bg-linear-to-r from-dark via-dark/60 to-transparent"
                aria-hidden="true"
            />

            <div className="relative z-10 mx-auto flex min-h-[80vh] w-full max-w-7xl flex-col justify-center px-4 py-20 sm:w-10/12 lg:w-8/12 lg:px-0">
                <p className="text-sm font-medium uppercase tracking-[0.2em] text-dragon">{nameProject}</p>
                <Title
                    as="h1"
                    size="xl"
                    id="main-banner-heading"
                    className="mt-4 max-w-3xl font-bold tracking-tight text-platinum"
                >
                    {slogan}
                </Title>
                <p className="mt-5 max-w-xl text-lg text-text-secondary">
                    Внутренняя платформа команды: собираем, обсуждаем и храним наработки по нашей игре — от
                    персонажей и механик до карт и предметов. Всё в одном месте, чтобы ничего не терялось.
                </p>
                <div className="mt-8 flex flex-wrap gap-3">
                    <Link
                        to="/catalog"
                        className="ui-button bg-dragon hover:bg-dragon-hover px-5 py-3 text-white"
                    >
                        Открыть каталог наработок
                    </Link>
                    <Link
                        to="/auth"
                        className="ui-button bg-dark-sm border border-edge hover:border-dragon px-5 py-3"
                    >
                        Присоединиться к команде
                    </Link>
                </div>
                <dl className="mt-10 flex flex-wrap gap-x-8 gap-y-2 text-sm text-text-secondary">
                    {STATS.map((s) => (
                        <div key={s.label} className="flex gap-1.5">
                            <dt className="sr-only">{s.label}</dt>
                            <dd>
                                <b className="text-text-primary">{s.value}</b> {s.label}
                            </dd>
                        </div>
                    ))}
                </dl>
            </div>
        </section>
    );
};
