import { useUserStore } from '@/store/user';
import React from 'react';

interface Props {
    children: React.ReactNode;
    found_role: string;
}

export const ViewRole: React.FC<Props> = ({ children, found_role }: Props) => {
    const user = useUserStore((state) => state.user);

    if (!user?.role || !found_role) {
        return;
    }

    if (user?.role == found_role) {
        return <>{children}</>;
    }
};
