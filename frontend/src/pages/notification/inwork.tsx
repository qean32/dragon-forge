// В проекте отсутствует модуль иллюстраций.
// import { Illustration } from '@/component/ui/illustration';
import { Link } from 'react-router-dom';
import { cn } from '@/lib/func';

interface Props {
    className?: string;
}

export const Inwork = ({ className }: Props) => (
    <main
        className={cn(
            'fixed inset-0 flex flex-col items-center justify-center gap-8 bg-darkness px-6 text-center',
            className,
        )}
    >
        <div className="flex flex-col items-center gap-4">
            <h1 className="text-5xl font-bold uppercase tracking-tight sm:text-7xl">
                В разработке
                <span className="text-dragon">!</span>
            </h1>

            <p className="max-w-md text-sm text-text-secondary">
                Кажется, этот раздел всё ещё разрабатывается
            </p>

            <Link
                to="/"
                className="text-sm text-dragon underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-platinum"
            >
                На главную
            </Link>
        </div>

        {/* Illustration недоступен без модуля иллюстраций.
        <span className="art-seal">
            <Illustration art="hammer" />
        </span>
        */}
    </main>
);
