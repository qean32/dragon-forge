import { create } from 'zustand';
import type { Category } from '@/model';
import { handleRequest } from '@/lib/func';
import { categoryService } from '@/service';

interface CategoriesState {
    categories: Category[] | null;
    loading: boolean;
    refetch: () => Promise<void>;
}

export const useCategoriesStore = create<CategoriesState>((set) => ({
    categories: null,
    loading: false,

    refetch: async () => {
        set({ loading: true });
        try {
            await handleRequest({
                data: null,
                fetch: () => categoryService.list(),
                callback: (data) => set({ categories: data.data ?? [] }),
            });
        } finally {
            set({ loading: false });
        }
    },
}));

export const useCategories = () => useCategoriesStore();
