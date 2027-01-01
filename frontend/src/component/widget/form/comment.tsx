import { FormProvider } from 'react-hook-form';
import { useMyForm } from '@/lib/hook';
import { commentService } from '@/service';
import { Comment, CommentSchema } from '@/model';
import { handleRequest, toast_, cn } from '@/lib/func';
import { TextInput, AttachmentInput, Button } from '@/component/ui';

interface Props {
    cardId: number;
    className?: string;
    onCreated?: (comment: Comment) => void;
}

export const CommentForm = ({ cardId, className, onCreated }: Props) => {
    const { form, submitHandler } = useMyForm({
        schema: CommentSchema,
        submitCallBack: async (data) => {
            await handleRequest({
                data: { ...data, cardId },
                fetch: (d) => commentService.create(d),
                callback: (comment) => {
                    toast_('Комментарий добавлен');
                    form.reset();
                    onCreated?.(comment);
                },
            });
        },
        defaultValues: {
            cardId,
        },
    });

    const { isSubmitting } = form.formState;

    return (
        <FormProvider {...form}>
            <form
                onSubmit={submitHandler}
                className={cn('flex w-full items-end gap-3', className)}
                noValidate
            >
                <div className="min-w-0 flex-1">
                    <TextInput
                        name="message"
                        noError
                        label="Комментарий"
                        placeholder="Написать комментарий..."
                        disabled={isSubmitting}
                    />
                </div>

                <AttachmentInput name="files" max={5} accept="*/*" disabled={isSubmitting} />

                <Button type="submit" variant="secondary" className="shrink-0" loading={isSubmitting}>
                    Отправить
                </Button>
            </form>
        </FormProvider>
    );
};
