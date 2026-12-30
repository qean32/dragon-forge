import { useUserStore } from '@/store/user';
import React from 'react';

interface Props {
    reverse?: boolean;
    children: React.ReactNode;
    found_id: number | null;
}

export const ViewAuthor: React.FC<Props> = ({ children, found_id, reverse = false }: Props) => {
    const user = useUserStore((state) => state.user);

    if (!user || !found_id) {
        return;
    }

    if (reverse && found_id != user?.id) {
        return <>{children}</>;
    }

    if (user && found_id == user?.id) {
        return <>{children}</>;
    }
};
