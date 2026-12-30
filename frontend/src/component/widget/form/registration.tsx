import { FormProvider } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { useMyForm } from '@/lib/hook';
import { RegistrationSchema } from '@/model';
import { authService, type AuthResult } from '@/service';
import { handleRequest, toast_ } from '@/lib/func';
import { useUserStore } from '@/store/user';
import { TextInput, Checkbox } from '@/component/ui';
import { Button, GoogleButton, TextButton } from '@/component/ui';

interface Props {
    onSwitch: () => void;
}

export const RegistrationForm = ({ onSwitch }: Props) => {
    const setUser = useUserStore((state) => state.setUser);
    const navigate = useNavigate();

    const { form, submitHandler } = useMyForm({
        schema: RegistrationSchema,
        submitCallBack: async (data) => {
            await handleRequest({
                data,
                fetch: authService.registration,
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
                    maxLength={64}
                />
                <TextInput
                    name="name"
                    type="text"
                    label="Никнейм"
                    placeholder="Ваш никнейм"
                    autoComplete="username"
                    maxLength={64}
                />
                <TextInput
                    name="password"
                    type="password"
                    label="Пароль"
                    placeholder="Минимум 8 символов"
                    autoComplete="new-password"
                />

                <Checkbox
                    name="terms"
                    title="Мне больше 18 лет и я согласен с условиями конфиденциальности"
                />

                <div className="mt-auto flex flex-col gap-2">
                    <Button type="submit" variant="primary" size="md" fullWidth loading={isSubmitting}>
                        Зарегистрироваться
                    </Button>
                    <GoogleButton mode="register" />
                    <TextButton onClick={onSwitch} className="pt-1" disabled={isSubmitting}>
                        Уже есть аккаунт? Войти
                    </TextButton>
                </div>
            </form>
        </FormProvider>
    );
};
