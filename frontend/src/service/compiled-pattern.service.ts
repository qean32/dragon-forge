import { Create, Update, Delete, Get, GetList } from '../../bindings/dragonforge/pkg/service/complitedservice';
import { DEFAULT_TAKE, validateId } from './base.service';
import { ListResult } from '../../bindings/dragonforge/pkg/service';
import { ComplitedAttributePattern } from '@/model';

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
    create(data: CreateCompiledPatternInput): Promise<ComplitedAttributePattern> {
        validateId(data.AttributePatternId);
        return Create({
            AttributePatternId: data.AttributePatternId,
            attributes: data.attributes ?? '',
        });
    }

    update(req: UpdateCompiledPatternInput): Promise<ComplitedAttributePattern> {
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

    get(id: number): Promise<ComplitedAttributePattern> {
        validateId(id);
        return Get(id);
    }

    list(filters: CompiledPatternFilters = {}): Promise<ListResult<ComplitedAttributePattern>> {
        return GetList(
            filters.skip ?? 0,
            filters.take ?? DEFAULT_TAKE,
            filters.AttributePatternId ?? null,
            filters.search ?? null,
        );
    }
}

export const compiledPatternService = new CompiledPatternService();
