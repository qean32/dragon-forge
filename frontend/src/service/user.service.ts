import { Get, GetList, Update } from '../../bindings/dragonforge/pkg/service/userservice';
import type { User } from '../../bindings/dragonforge/pkg/model/models';
import type { ListResult } from '../../bindings/dragonforge/pkg/service';
import { validateId } from './base.service';

export class UserService {
    get(id: number): Promise<User> {
        validateId(id);
        return Get(id);
    }

    list({
        skip = 0,
        take = 50,
        search = '',
    }: { skip?: number; take?: number; search?: string } = {}): Promise<ListResult<User>> {
        return GetList(skip, take, search);
    }

    update(name?: string, bio?: string): Promise<User> {
        return Update(name ?? null, bio ?? null);
    }
}

export const userService = new UserService();
