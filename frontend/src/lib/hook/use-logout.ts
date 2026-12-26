import { authService } from '@/service';
import { useUserStore } from '@/store';
import React from 'react';
import { handleRequest } from '../func/handler-request';
import { toast_ } from '../func/toast';

export const useLogout = () => {
    const clear = useUserStore((state) => state.clear);
    const [loggingOut, setLoggingOut] = React.useState(false);

    const logout = React.useCallback(async () => {
        if (loggingOut) return;
        setLoggingOut(true);
        try {
            await handleRequest<null, void>({
                data: null,
                fetch: () => authService.logout(),
            });
            clear();
            toast_('Вы покинули нас');
        } finally {
            setLoggingOut(false);
        }
    }, [loggingOut, clear]);

    return logout;
};
