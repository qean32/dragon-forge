import { zodResolver } from '@hookform/resolvers/zod';
import {
    useForm,
    type DefaultValues,
    type FieldValues,
    type SubmitErrorHandler,
    type SubmitHandler,
} from 'react-hook-form';
import type { z } from 'zod';
import { toast_ } from '@/lib/func';

interface FormOptions<Input extends FieldValues, Output extends FieldValues> {
    schema: z.ZodType<Output, Input>;
    submitCallBack: SubmitHandler<Output>;
    submitErrorCallBack?: SubmitErrorHandler<Input>;
    defaultValues?: DefaultValues<Input>;
}

export function useMyForm<Input extends FieldValues, Output extends FieldValues>({
    schema,
    submitCallBack,
    submitErrorCallBack,
    defaultValues,
}: FormOptions<Input, Output>) {
    const form = useForm<Input, unknown, Output>({
        mode: 'onChange',
        resolver: zodResolver(schema),
        defaultValues,
    });

    const onError: SubmitErrorHandler<Input> = (errors) => {
        submitErrorCallBack?.(errors);
        toast_('Поля заполнены некорректно');
    };

    return { submitHandler: form.handleSubmit(submitCallBack, onError), form, clear: form.reset };
}
