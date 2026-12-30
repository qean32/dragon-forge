import { FormProvider } from 'react-hook-form';
import { FormActions, TextInput } from '@/component/ui';
import { useMyForm } from '@/lib/hook';
import { dialogueService } from '@/service/dialogue.service';
import { handleRequest, toast_, cn } from '@/lib/func';
import { modeEnum } from '@/config';
import { DialogueDetails, DialogueSchema } from '@/model';

interface Props {
    defaultValues?: Partial<DialogueDetails>;
    className?: string;
    mode?: modeEnum;
    dialogueId?: number;
    revision?: number;
    busy?: boolean;
    error?: string;
    onSuccess?: (dialogue: DialogueDetails) => void;
    onClose?: () => void;
    submit?: (data: DialogueDetails) => void | Promise<void>;
}

export const DialogueForm = ({
    className,
    defaultValues,
    dialogueId,
    revision,
    mode = modeEnum.create,
    busy = false,
    error,
    onSuccess,
    onClose,
    submit,
}: Props) => {
    const isUpdate = mode === modeEnum.update;

    const { form, submitHandler } = useMyForm({
        schema: DialogueSchema,
        defaultValues,
        submitCallBack: async (data) => {
            if (submit) {
                await submit(data);
                return;
            }

            if (isUpdate && (dialogueId == null || revision == null)) {
                toast_('Не указаны id или ревизия диалога');
                return;
            }

            const fetchFn = isUpdate
                ? () =>
                    dialogueService.save(
                        { id: dialogueId!, revision: revision! },
                        { type: 'details', details: data },
                    )
                : () => dialogueService.create(data);

            await handleRequest({
                data,
                fetch: fetchFn,
                callback: (dialogue) => {
                    toast_(isUpdate ? 'Диалог обновлён' : 'Диалог создан');
                    onSuccess?.(dialogue as unknown as DialogueDetails);
                    onClose?.();
                },
            });
        },
    });

    return (
        <FormProvider {...form}>
            <form
                onSubmit={submitHandler}
                className={cn('flex flex-col gap-6 flex-1', className)}
                noValidate
            >
                <section className="flex flex-col gap-4">
                    <TextInput
                        name="title"
                        noError
                        label="Название диалога"
                        placeholder="Например, Разговор у ворот"
                    />
                    <TextInput
                        name="description"
                        noError
                        label="Описание"
                        placeholder="Краткое описание диалога"
                    />
                </section>

                {error && (
                    <p role="alert" className="text-sm text-negative">
                        {error}
                    </p>
                )}

                <FormActions
                    isSubmitting={busy || form.formState.isSubmitting}
                    submitLabel={isUpdate ? 'Обновить диалог' : 'Создать диалог'}
                    onCancel={onClose}
                />
            </form>
        </FormProvider>
    );
};
