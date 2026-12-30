import { FormProvider } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { useMyForm } from '@/lib/hook';
import { AuthSchema } from '@/model';
import { authService, type AuthResult } from '@/service';
import { handleRequest, toast_ } from '@/lib/func';
import { useUserStore } from '@/store/user';
import { TextInput } from '@/component/ui';
import { Button, GoogleButton, TextButton } from '@/component/ui';

interface Props {
    onSwitch: () => void;
}

export const AuthForm = ({ onSwitch }: Props) => {
    const setUser = useUserStore((state) => state.setUser);
    const navigate = useNavigate();

    const { form, submitHandler } = useMyForm({
        schema: AuthSchema,
        submitCallBack: async (data) => {
            await handleRequest({
                data,
                fetch: authService.auth,
                callback: (r: AuthResult) => {
                    setUser(r.user);
                    toast_('Добро пожаловать!');
                    navigate('/');
                },
            });
        },
    });

    const { isSubmitting } = form.formState;

    return (
        <FormProvider {...form}>
            <form onSubmit={submitHandler} noValidate className="flex flex-1 flex-col gap-2">
                <TextInput
                    name="email"
                    type="email"
                    label="Почта"
                    placeholder="you@example.com"
                    autoComplete="email"
                />
                <TextInput name="password" type="password" label="Пароль" autoComplete="current-password" />

                <div className="mt-auto flex flex-col gap-2">
                    <Button type="submit" variant="primary" size="md" fullWidth loading={isSubmitting}>
                        Войти
                    </Button>
                    <GoogleButton />
                    <TextButton onClick={onSwitch} className="pt-1" disabled={isSubmitting}>
                        Нет аккаунта? Зарегистрироваться
                    </TextButton>
                </div>
            </form>
        </FormProvider>
    );
};
