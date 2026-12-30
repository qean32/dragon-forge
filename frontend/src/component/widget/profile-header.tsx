import * as React from 'react';
import { Title } from '@/component/ui/title';
import { cn } from '@/lib/func';
import { useLogout } from '@/lib/hook/use-logout';
import type { User } from '@/model';
import { ViewAuthor } from '@/component/core/protected';
import { TextButton } from '../form';

interface Props {
    user: User;
    className?: string;
    onEdit?: () => void;
}

export const ProfileHeader = ({ user, className, onEdit }: Props) => {
    const initial = user.name?.trim().charAt(0).toUpperCase() || '?';
    const logout = useLogout();

    const titleId = React.useId();

    return (
        <section
            aria-labelledby={titleId}
            className={cn(
                'flex flex-col gap-5 rounded-2xl border border-edge bg-darkness p-5 sm:flex-row sm:items-start sm:gap-6 sm:p-6 2xl:gap-8 2xl:p-8',
                className,
            )}
        >
            <div className="relative flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-full bg-dragon-deep border border-dragon sm:h-24 sm:w-24 2xl:h-28 2xl:w-28">
                <span
                    aria-hidden="true"
                    className="text-2xl font-semibold text-dragon sm:text-3xl 2xl:text-4xl"
                >
                    {initial}
                </span>
            </div>

            <div className="flex min-w-0 flex-1 flex-col gap-3">
                <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                        <Title
                            as="h1"
                            id={titleId}
                            size="xl"
                            className="font-bold tracking-tight text-platinum"
                        >
                            {user.name}
                        </Title>
                        {user.email && (
                            <p className="mt-1 text-sm font-medium text-text-secondary">{user.email}</p>
                        )}
                        {user.role && (
                            <span className="mt-1 inline-block rounded-full bg-border-hover px-2 py-0.5 text-xs font-medium text-text-secondary">
                                {user.role}
                            </span>
                        )}
                    </div>

                    <ViewAuthor payload_id={user.id}>
                        <div className="flex gap-3">
                            <TextButton onClick={onEdit} disabled={!onEdit}>
                                Редактировать профиль
                            </TextButton>
                            <TextButton onClick={logout}>Выход</TextButton>
                        </div>
                    </ViewAuthor>
                </div>

                {user.bio && (
                    <p className="max-w-2xl text-sm leading-relaxed text-text-secondary">{user.bio}</p>
                )}
            </div>
        </section>
    );
};
