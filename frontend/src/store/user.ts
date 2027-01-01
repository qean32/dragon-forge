import { create } from 'zustand';
import type { User } from '@/model';
// Общие экспорты подключают scenario-drafts, который подписывается на это хранилище.
import { decodeJwt } from '@/lib/func/decode-jwt';
import { userService } from '@/service/user.service';
import { Load } from '../../bindings/dragonforge/pkg/service/tokenservice';

interface JwtPayload {
    sub?: string | number;
    exp?: number;
    id?: number;
    name?: string;
    email?: string;
    role?: string;
}

type SessionUser = Pick<User, 'id'> & Partial<Omit<User, 'id'>>;

interface UserState {
    user: SessionUser | null;
    loading: boolean;
    setUser: React.Dispatch<React.SetStateAction<SessionUser | null>>;
    refetch: () => Promise<void>;
    clear: () => void;
}

export const useUserStore = create<UserState>((set) => ({
    user: null,
    loading: true,

    setUser: (updater) =>
        set((state) => ({
            user: typeof updater === 'function' ? updater(state.user) : updater,
        })),

    refetch: async () => {
        set({ loading: true });
        try {
            const [access] = await Load();
            if (!access) {
                set({ user: null });
                return;
            }

            const payload = decodeJwt<JwtPayload>(access);
            if (!payload) {
                set({ user: null });
                return;
            }

            if (payload.id != null) {
                set({ user: { ...payload, id: payload.id } });
                return;
            }

            const userId = Number(payload.sub);
            if (!Number.isFinite(userId)) {
                set({ user: null });
                return;
            }

            const fetched = await userService.get(userId);
            set({ user: fetched });
        } catch {
            set({ user: null });
        } finally {
            set({ loading: false });
        }
    },

    clear: () => set({ user: null }),
}));

export const useUser = () => useUserStore();
