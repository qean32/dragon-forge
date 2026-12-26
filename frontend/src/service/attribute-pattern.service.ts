import {
    Create,
    Update,
    Delete,
    Get,
    GetList,
} from '../../bindings/dragonforge/pkg/service/attributepatternservice';
import type { AttributePattern } from '@/model';
import { DEFAULT_TAKE, validateId } from './base.service';
import { ListResult } from '../../bindings/dragonforge/pkg/service';

export interface AttributePatternFilters {
    skip?: number;
    take?: number;
    search?: string | null;
}

export interface CreateAttributePatternInput {
    name: string;
    attributeIds?: number[];
}

export interface UpdateAttributePatternInput {
    id: number;
    name?: string | null;
    attributeIds?: number[];
}

export class AttributePatternService {
    create(data: CreateAttributePatternInput): Promise<AttributePattern> {
        return Create(data.name, data.attributeIds ?? []);
    }

    update(req: UpdateAttributePatternInput): Promise<AttributePattern> {
        validateId(req.id);
        return Update(req.id, req.name ?? null, req.attributeIds ?? []);
    }

    async delete(id: number): Promise<void> {
        validateId(id);
        await Delete(id);
    }

    get(id: number): Promise<AttributePattern> {
        validateId(id);
        return Get(id);
    }

    list(filters: AttributePatternFilters = {}): Promise<ListResult<AttributePattern>> {
        return GetList(filters.skip ?? 0, filters.take ?? DEFAULT_TAKE, filters.search ?? null);
    }
}

export const attributePatternService = new AttributePatternService();
