import { listAll, attributePatternService, attributeService, compiledPatternService } from '@/service';
import { create } from 'zustand';
import type { Attribute, AttributePattern, ComplitedAttributePattern } from '@/model';
import { handleRequest } from '@/lib/func';

interface AttributeState {
    attributes: Attribute[] | null;
    attributePatterns: AttributePattern[] | null;
    compiledPatterns: ComplitedAttributePattern[] | null;
    loading: boolean;
    refetch: () => Promise<void>;
}

export const useAttributeStore = create<AttributeState>((set) => ({
    attributes: null,
    attributePatterns: null,
    compiledPatterns: null,
    loading: false,

    refetch: async () => {
        set({ loading: true });
        try {
            await Promise.all([
                handleRequest({
                    data: null,
                    fetch: () => listAll(attributeService.list),
                    callback: (data) => set({ attributes: data.data ?? [] }),
                }),
                handleRequest({
                    data: null,
                    fetch: () => listAll(attributePatternService.list),
                    callback: (data) => set({ attributePatterns: data.data ?? [] }),
                }),
                handleRequest({
                    data: null,
                    fetch: () => listAll(compiledPatternService.list),
                    callback: (data) => set({ compiledPatterns: data.data ?? [] }),
                }),
            ]);
        } finally {
            set({ loading: false });
        }
    },
}));

export const useAttributes = () => useAttributeStore();
