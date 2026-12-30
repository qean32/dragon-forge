import { Create, Delete } from '../../bindings/dragonforge/pkg/service/commentservice';
import type { FileUploadInput } from '../../bindings/dragonforge/pkg/service/index';
import type { Comment, CommentFormSchema } from '@/model';
import { validateId } from './base.service';
import { toUploadInput } from '@/lib/func/utils';

export class CommentService {
    async create(data: CommentFormSchema & { cardId: number }): Promise<Comment> {
        const uploaded = data.files?.length ? await Promise.all(data.files.map(toUploadInput)) : [];

        const files: FileUploadInput[] = uploaded
            .filter((v): v is Exclude<typeof v, string> => typeof v !== 'string')
            .map((v) => v as FileUploadInput);

        return Create({
            cardId: data.cardId,
            message: data.message,
            files,
        });
    }

    async delete(id: number): Promise<void> {
        validateId(id);
        await Delete(id);
    }
}

export const commentService = new CommentService();
