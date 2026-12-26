import { Create, GetList, Delete } from '../../bindings/dragonforge/pkg/service/tagservice';
import type { Tag } from '../../bindings/dragonforge/pkg/model/models';
import type { ListResult } from '../../bindings/dragonforge/pkg/service';
import { validateId } from './base.service';

export class TagService {
    create(name: string): Promise<Tag> {
        return Create(name);
    }

    list(search: string | null = null): Promise<ListResult<Tag>> {
        return GetList(search);
    }

    async delete(id: number): Promise<void> {
        validateId(id);
        await Delete(id);
    }
}

export const tagService = new TagService();
