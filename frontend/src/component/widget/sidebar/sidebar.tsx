import { useCallback } from 'react';
import { useLocation } from 'react-router-dom';
import { cn } from '@/lib/func';
import { SidebarItem } from './sidebar-item';
import { Icon, type IconName } from '@/assets/icon';
import { useBack, useLogout } from '@/lib/hook';
import { ProfileAvatar } from '@/component/ui/profile/profile-avatar';

interface Props {
    className?: string;
}

const MAIN_NAV = [
    { href: '/', label: 'Главная', icon: 'home' },
    { href: '/about', label: 'О проекте', icon: 'info' },
    { href: '/community', label: 'Сообщество', icon: 'users' },
    { href: '/catalog', label: 'Каталог', icon: 'cards' },
    { href: '/dialogues', label: 'Диалоги', icon: 'chat' },
    { href: '/scenarios', label: 'Сценарии', icon: 'book' },
] as const satisfies readonly { href: string; label: string; icon: IconName }[];

const ADMIN_NAV = [
    { href: '/categories', label: 'Категории', icon: 'grid' },
    { href: '/stats', label: 'Атрибуты', icon: 'stats' },
    { href: '/tags', label: 'Теги', icon: 'tag' },
    { href: '/complited', label: 'Готовые наборы', icon: 'layers' },
] as const satisfies readonly { href: string; label: string; icon: IconName }[];

export const Sidebar = ({ className }: Props) => {
    const { pathname } = useLocation();
    const goBack = useBack();

    const isActive = useCallback(
        (path: string) =>
            path === '/'
                ? pathname === '/'
                : pathname.startsWith(path) || (path === '/catalog' && pathname.startsWith('/card/')),
        [pathname],
    );
    const logout = useLogout();

    return (
        <aside
            className={cn(
                'fixed left-0 top-0 z-40 flex h-dvh w-16 flex-col items-center',
                'side-rail gap-2 bg-dark-primary px-2 py-3',
                className,
            )}
        >
            <nav
                className="flex min-h-0 w-full flex-1 flex-col items-center gap-1 overflow-y-auto"
                aria-label="Основная навигация"
            >
                <SidebarItem icon={<Icon name="back" size={20} />} label="Назад" onClick={() => goBack()} />

                {MAIN_NAV.map(({ href, label, icon }) => (
                    <SidebarItem
                        key={href}
                        icon={<Icon name={icon} size={20} />}
                        label={label}
                        href={href}
                        active={isActive(href)}
                    />
                ))}

                <span aria-hidden="true" className="my-2 w-4 shrink-0 border-2 border-t border-border-active" />
                {ADMIN_NAV.map(({ href, label, icon }) => (
                    <SidebarItem
                        key={href}
                        icon={<Icon name={icon} size={20} />}
                        label={label}
                        href={href}
                        active={isActive(href)}
                    />
                ))}
            </nav>

            <div className="flex shrink-0 flex-col items-center gap-2">
                <SidebarItem icon={<Icon name="logout" size={20} />} label="Выйти" onClick={logout} />
                <ProfileAvatar size="xs" />
            </div>
        </aside>
    );
};
