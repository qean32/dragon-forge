import * as React from 'react';
import { Title, Background } from '@/component/ui';
import { cn } from '@/lib/func';
import { AuthForm, RegistrationForm } from '@/component/widget';

type Mode = 'login' | 'register';

export const Auth = ({ initialMode = 'login' }: { initialMode?: Mode }) => {
    const [mode, setMode] = React.useState<Mode>(initialMode);
    const isLogin = mode === 'login';

    const toRegister = React.useCallback(() => setMode('register'), []);
    const toLogin = React.useCallback(() => setMode('login'), []);

    return (
        <main className="workspace relative flex min-h-dvh flex-col items-center justify-center px-4 py-2">
            <Background />
            <div className="relative w-104 max-w-full rounded-panel border border-edge bg-dark-primary/95 p-8 shadow-2xl">
                <div className="relative grid">
                    <section
                        aria-hidden={!isLogin}
                        {...(!isLogin && { inert: true })}
                        className={cn(
                            'col-start-1 row-start-1 flex flex-col gap-4',
                            'transition-[opacity,transform] duration-300 ease-out',
                            isLogin
                                ? 'translate-x-0 opacity-100'
                                : '-translate-x-4 opacity-0 pointer-events-none absolute inset-x-0 top-0 invisible',
                        )}
                    >
                        <header className="flex flex-col gap-1 text-center">
                            <Title as="h1" size="md">
                                Вход
                            </Title>
                            <p className="text-sm text-dragon-text-muted">Войдите, чтобы продолжить</p>
                        </header>
                        <AuthForm onSwitch={toRegister} />
                    </section>

                    <section
                        aria-hidden={isLogin}
                        {...(isLogin && { inert: true })}
                        className={cn(
                            'col-start-1 row-start-1 flex flex-col gap-4',
                            'transition-[opacity,transform] duration-300 ease-out',
                            !isLogin
                                ? 'translate-x-0 opacity-100'
                                : 'translate-x-4 opacity-0 pointer-events-none absolute inset-x-0 top-0 invisible',
                        )}
                    >
                        <header className="flex flex-col gap-1 text-center">
                            <Title as="h1" size="md">
                                Регистрация
                            </Title>
                            <p className="text-sm text-dragon-text-muted">Создайте аккаунт, чтобы начать</p>
                        </header>
                        <RegistrationForm onSwitch={toLogin} />
                    </section>
                </div>
            </div>
        </main>
    );
};
