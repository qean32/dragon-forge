import { Create, Update, Delete, Get, GetList } from '../../bindings/dragonforge/pkg/service/complitedservice';
import type { CompiledPattern } from '@/model';
import { DEFAULT_TAKE, validateId } from './base.service';
import { ListResult } from '../../bindings/dragonforge/pkg/service';

export interface CompiledPatternFilters {
    skip?: number;
    take?: number;
    AttributePatternId?: number | null;
    search?: string | null;
}

export interface CreateCompiledPatternInput {
    AttributePatternId: number;
    attributes?: string;
}

export interface UpdateCompiledPatternInput {
    id: number;
    AttributePatternId?: number | null;
    attributes?: string | null;
}

export class CompiledPatternService {
    create(data: CreateCompiledPatternInput): Promise<CompiledPattern> {
        validateId(data.AttributePatternId);
        return Create({
            AttributePatternId: data.AttributePatternId,
            attributes: data.attributes ?? '',
        });
    }

    update(req: UpdateCompiledPatternInput): Promise<CompiledPattern> {
        validateId(req.id);
        return Update({
            id: req.id,
            AttributePatternId: req.AttributePatternId ?? null,
            attributes: req.attributes ?? null,
        });
    }

    async delete(id: number): Promise<void> {
        validateId(id);
        await Delete(id);
    }

    get(id: number): Promise<CompiledPattern> {
        validateId(id);
        return Get(id);
    }

    list(filters: CompiledPatternFilters = {}): Promise<ListResult<CompiledPattern>> {
        return GetList(
            filters.skip ?? 0,
            filters.take ?? DEFAULT_TAKE,
            filters.AttributePatternId ?? null,
            filters.search ?? null,
        );
    }
}

export const compiledPatternService = new CompiledPatternService();
