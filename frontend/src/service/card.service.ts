import { AddRelation, Create, Get, GetList, Update, Delete } from '../../bindings/dragonforge/pkg/service/cardservice';
import type { FileUploadInput, ListResult, UpdateInput } from '../../bindings/dragonforge/pkg/service/index';
import type { Card } from '../../bindings/dragonforge/pkg/model/models';
import { parseWailsError } from '@/lib/func';
import { DEFAULT_TAKE, validateId } from './base.service';
import { CardFormSchema } from '@/model';
import { toUploadInput } from '@/lib/func/utils';

export interface CardFilters {
    skip?: number;
    take?: number;
    categoryId?: number | null;
    subCategoryId?: number | null;
    authorId?: number | null;
    search?: string | null;
    tagIds?: number[];
}

const toUpload = async (v: Parameters<typeof toUploadInput>[0]): Promise<FileUploadInput | null> => {
    const res = await toUploadInput(v);
    return typeof res === 'string' ? null : res;
};

export class CardService {
    async create(data: CardFormSchema): Promise<Card> {
        const label = data.label ? await toUpload(data.label) : null;
        const gallery = data.gallery?.length
            ? (await Promise.all(data.gallery.map(toUpload))).filter((v): v is FileUploadInput => v != null)
            : null;

        return Create({
            categoryId: data.categoryId,
            subCategoryId: data.subCategoryId ?? null,
            name: data.name,
            subtitle: data.subtitle ?? null,
            description: data.description ?? null,
            label,
            gallery,
            tagIds: data.tagIds ?? [],
            relatedIds: data.relatedIds ?? [],
            attributes: data.attributes ?? '',
            complitedAttributePatternIds: data.complitedAttributePatternIds ?? [],
        });
    }

    async addRelation(sourceId: number, targetId: number): Promise<Card> {
        validateId(sourceId, 'sourceId');
        validateId(targetId, 'targetId');
        if (sourceId === targetId) throw new Error('Нельзя связать карточку с самой собой');
        try {
            return await AddRelation(sourceId, targetId);
        } catch (error) {
            const { code } = parseWailsError(error);
            if (code === 'AlreadyExists') throw new Error('AlreadyExists: Карточки уже связаны');
            if (code === 'NotFound') throw new Error('NotFound: Карточка не найдена');
            throw error;
        }
    }

    get(id: number): Promise<Card> {
        validateId(id);
        return Get(id);
    }

    list(filters: CardFilters = {}): Promise<ListResult<Card>> {
        return GetList(
            filters.skip ?? 0,
            filters.take ?? DEFAULT_TAKE,
            filters.categoryId ?? null,
            filters.subCategoryId ?? null,
            filters.authorId ?? null,
            filters.search ?? null,
            filters.tagIds ?? [],
        );
    }

    async updateFromForm(id: number, data: CardFormSchema): Promise<Card> {
        const galleryUrls: string[] = [];
        const uploads: Promise<FileUploadInput | null>[] = [];
        for (const file of data.gallery ?? []) {
            if (typeof file === 'string') galleryUrls.push(file);
            else if (!(file instanceof File) && file.content === null) galleryUrls.push(file.filename);
            else uploads.push(toUpload(file));
        }
        const gallery = (await Promise.all(uploads)).filter((file) => file !== null);
        const label = data.label ? await toUpload(data.label) : null;
        return this.update({
            id,
            categoryId: data.categoryId,
            subCategoryId: data.subCategoryId,
            name: data.name,
            subtitle: data.subtitle ?? null,
            description: data.description ?? null,
            label,
            gallery,
            galleryUrls,
            tagIds: data.tagIds ?? [],
            relatedIds: data.relatedIds ?? [],
            attributes: data.attributes,
            complitedAttributePatternIds: data.complitedAttributePatternIds,
        });
    }

    update(req: UpdateInput): Promise<Card> {
        validateId(req.id);
        return Update({
            id: req.id,
            categoryId: req.categoryId ?? null,
            subCategoryId: req.subCategoryId ?? null,
            name: req.name ?? null,
            subtitle: req.subtitle ?? null,
            description: req.description ?? null,
            label: req.label ?? null,
            gallery: req.gallery ?? [],
            galleryUrls: req.galleryUrls ?? [],
            tagIds: req.tagIds ?? [],
            relatedIds: req.relatedIds ?? [],
            attributes: req.attributes ?? '',
            complitedAttributePatternIds: req.complitedAttributePatternIds ?? [],
        });
    }

    async delete(id: number): Promise<void> {
        validateId(id);
        await Delete(id);
    }
}

export const cardService = new CardService();
