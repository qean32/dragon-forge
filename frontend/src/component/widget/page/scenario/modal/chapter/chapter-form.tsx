import { FormProvider } from 'react-hook-form';
import { FormActions, TextInput } from '@/component/ui';
import { ChapterSchema, type ApplyScenario, type Chapter } from '@/model';
import { useMyForm } from '@/lib/hook';
import { toast_ } from '@/lib/func';

interface Props {
    chapter?: Chapter;
    apply: ApplyScenario;
    onClose: () => void;
}

export const ChapterForm = ({ chapter, apply, onClose }: Props) => {
    const { form, submitHandler } = useMyForm({
        schema: ChapterSchema,
        defaultValues: { title: chapter?.title ?? '' },
        submitCallBack: async ({ title }) => {
            const saved = await apply(chapter ? { type: 'rename', id: chapter.id, title } : { type: 'add', title });
            if (!saved) return;
            toast_(chapter ? 'Глава обновлена' : 'Глава создана');
            onClose();
        },
    });

    return (
        <FormProvider {...form}>
            <form onSubmit={submitHandler} noValidate className="flex flex-1 flex-col gap-6">
                <TextInput name="title" label="Название главы" placeholder="Например, Пролог" maxLength={120} />
                <FormActions
                    submitLabel={chapter ? 'Сохранить' : 'Добавить главу'}
                    isSubmitting={form.formState.isSubmitting}
                    onCancel={onClose}
                />
            </form>
        </FormProvider>
    );
};
