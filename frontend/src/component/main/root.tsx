import { useBootstrap } from '@/store';
import React from 'react';
import { Toaster } from 'react-hot-toast';
import { ModalHost } from './modal';

interface RootProps {
    children: React.ReactNode;
}

class AppErrorBoundary extends React.Component<{ children: React.ReactNode }, { error: Error | null }> {
    state = { error: null as Error | null };

    static getDerivedStateFromError(error: Error) {
        return { error };
    }

    componentDidCatch(error: Error, info: React.ErrorInfo) {
        console.error('App crashed:', error, info);
    }

    render() {
        if (this.state.error) {
            return (
                <div className="flex items-center justify-center w-full min-h-dvh bg-dark">
                    <div role="alert" className="max-w-2xl rounded-panel p-6 bg-dark-card border border-edge">
                        <h1 className="mb-2 text-xl font-semibold text-negative">Что-то пошло не так</h1>
                        <pre style={{ whiteSpace: 'pre-wrap' }}>{this.state.error.message}</pre>
                        <button
                            className="mt-4 rounded-control px-4 py-2 bg-dragon hover:bg-dragon-hover"
                            type="button"
                            onClick={() => location.reload()}
                        >
                            Перезагрузить
                        </button>
                    </div>
                </div>
            );
        }
        return this.props.children;
    }
}

const AppShell: React.FC<RootProps> = ({ children }) => {
    useBootstrap();

    return (
        <>
            {children}
            <ModalHost />
            <Toaster position="bottom-right" toastOptions={{ duration: 4000 }} />
        </>
    );
};

export const Root: React.FC<RootProps> = ({ children }) => {
    const content = <AppShell>{children}</AppShell>;

    return (
        <AppErrorBoundary>
            {import.meta.env.DEV ? <React.StrictMode>{content}</React.StrictMode> : content}
        </AppErrorBoundary>
    );
};
