import {
    Create,
    Update,
    Get,
    GetList,
    Delete,
    CreateSub,
    UpdateSub,
    GetSub,
    DeleteSub,
} from '../../bindings/dragonforge/pkg/service/categoryservice';
import type { Category, SubCategory } from '../../bindings/dragonforge/pkg/model/models';
import type { ListResult } from '../../bindings/dragonforge/pkg/service';
import { validateId } from './base.service';

export class CategoryService {
    create(name: string): Promise<Category> {
        return Create(name);
    }

    update(id: number, name: string, AttributePatternId?: number | null): Promise<Category> {
        validateId(id);
        return Update(id, name, AttributePatternId ?? null);
    }

    get(id: number): Promise<Category> {
        validateId(id);
        return Get(id);
    }

    list(): Promise<ListResult<Category>> {
        return GetList();
    }

    async delete(id: number): Promise<void> {
        validateId(id);
        await Delete(id);
    }

    createSub(categoryId: number, name: string): Promise<SubCategory> {
        validateId(categoryId);
        return CreateSub(categoryId, name);
    }

    updateSub(id: number, name: string): Promise<SubCategory> {
        validateId(id);
        return UpdateSub(id, name);
    }

    getSub(id: number): Promise<SubCategory> {
        validateId(id);
        return GetSub(id);
    }

    async deleteSub(id: number): Promise<void> {
        validateId(id);
        await DeleteSub(id);
    }
}

export const categoryService = new CategoryService();
