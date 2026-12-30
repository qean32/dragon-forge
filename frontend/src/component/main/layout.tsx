import type { ReactNode } from 'react';
import { BreadCrumbs } from '@/component/ui';
import { cn } from '@/lib/func';

type BreadcrumbItem = {
    label: string;
    href?: string;
};

type LayoutProps = {
    children: ReactNode;
    breadcrumbs?: BreadcrumbItem[];
    maxWidth?: string;
    className?: string;
};

export const Layout = ({ children, breadcrumbs, maxWidth = 'max-w-[1600px]', className }: LayoutProps) => (
    <main
        className={cn(
            'workspace min-h-dvh px-4 py-6 font-sans text-smoke sm:px-6 lg:px-8 2xl:px-10',
            className,
        )}
    >
        <div className={`mx-auto flex w-full flex-col gap-8 ${maxWidth}`}>
            {breadcrumbs && breadcrumbs.length > 0 && <BreadCrumbs items={breadcrumbs} />}
            {children}
        </div>
    </main>
);
