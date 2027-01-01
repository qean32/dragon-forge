import { FormProvider } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { useMyForm } from '@/lib/hook';
import { cardService } from '@/service';
import { handleRequest, toast_, cn } from '@/lib/func';
import { modeEnum } from '@/config';
import {
    FormSectionTitle,
    TextInput,
    TextArea,
    CropImgInput,
    GalleryInput,
    Button,
    SelectTags,
    SelectSubCategory,
    SelectCompiledPatterns,
    SelectRelatedCards,
} from '@/component/ui';
import { type CardFormSchema, type AttributePattern, CardSchema, type ComplitedAttributePattern, type Card } from '@/model';

interface Props {
    defaultValues?: Partial<CardFormSchema>;
    aspect?: number;
    className?: string;
    mode?: modeEnum;
    cardId?: number;
    attributePattern?: AttributePattern | null;
    compiledPatterns?: ComplitedAttributePattern[];
    initialRelated?: Card[];
}

export const CardForm = ({
    className,
    aspect = 4 / 5,
    defaultValues,
    cardId,
    mode = modeEnum.create,
    // Для AttributesInput, которого пока нет в проекте.
    // attributePattern,
    // compiledPatterns = [],
    initialRelated = [],
}: Props) => {
    const navigate = useNavigate();
    const isUpdate = mode === modeEnum.update;

    const { form, submitHandler } = useMyForm({
        schema: CardSchema,
        submitCallBack: async (data) => {
            if (isUpdate && cardId == null) {
                toast_('Не указан id карточки');
                return;
            }

            const fetchFn =
                cardId != null && isUpdate
                    ? (values: CardFormSchema) => cardService.updateFromForm(cardId, values)
                    : cardService.create;
            await handleRequest({
                data,
                fetch: fetchFn,
                callback: () => {
                    toast_(isUpdate ? 'Карточка обновлена' : 'Карточка создана');
                    navigate(isUpdate ? `/card/${cardId}` : '/catalog');
                },
            });
        },
        defaultValues: { label: null, gallery: [], ...defaultValues },
    });
    const { isSubmitting } = form.formState;

    return (
        <FormProvider {...form}>
            <form onSubmit={submitHandler} className={cn('flex flex-col gap-8', className)} noValidate>
                <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
                    <section className="flex flex-col gap-4">
                        <FormSectionTitle>Основное</FormSectionTitle>

                        <div className="flex items-start gap-5">
                            <CropImgInput aspect={aspect} name="label" labelClass="w-48 sm:w-56 bg-dark" />

                            <div className="flex min-w-0 flex-1 flex-col gap-4">
                                <div className="flex flex-col gap-2">
                                    <TextInput
                                        name="name"
                                        label="Наименование"
                                        placeholder="Например: Дракон"
                                    />
                                    <TextInput
                                        name="subtitle"
                                        label="Подзаголовок"
                                        placeholder="Например: Огнедышащий"
                                    />
                                </div>
                                <SelectTags name="tagIds" />
                                <SelectSubCategory />
                            </div>
                        </div>
                    </section>

                    <section className="flex flex-col">
                        <div className="flex flex-col gap-4">
                            <GalleryInput name="gallery" max={10} />
                        </div>

                        <div className="flex flex-col gap-4">
                            <TextArea name="description" label="Описание" />
                        </div>
                    </section>
                </div>

                {/* В проекте нет AttributesInput. При редактировании сохраняем исходные значения.
                <section className="flex flex-col gap-4">
                    <AttributesInput
                        attributePattern={attributePattern}
                        compiledPatterns={compiledPatterns}
                    />
                </section>
                */}

                <section className="flex flex-col gap-4">
                    <FormSectionTitle>Наборы атрибутов</FormSectionTitle>
                    <SelectCompiledPatterns name="complitedAttributePatternIds" />
                    <p className="text-sm text-smoke-muted">
                        Выберите заполненные наборы атрибутов, которые будут привязаны к карточке.
                    </p>
                </section>

                <section className="flex flex-col gap-4">
                    <SelectRelatedCards name="relatedIds" excludeId={cardId} initialCards={initialRelated} />
                </section>

                <div className="flex justify-end">
                    <Button type="submit" variant="primary" loading={isSubmitting}>
                        {isUpdate ? 'Обновить карточку' : 'Создать карточку'}
                    </Button>
                </div>
            </form>
        </FormProvider>
    );
};
