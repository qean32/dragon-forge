import {
    Registration,
    Auth,
    Refresh,
    Logout,
    ResetPassword,
    ChangePassword,
} from '../../bindings/dragonforge/pkg/service/authservice';
import type { AuthResult } from '../../bindings/dragonforge/pkg/service';
import {
    AuthFormSchema,
    ChangePasswordFormSchema,
    RegistrationFormSchema,
    ResetPasswordFormSchema,
} from '@/model';

export type { AuthResult };

export class AuthService {
    registration(data: RegistrationFormSchema): Promise<AuthResult> {
        return Registration(data.name, data.email, data.password);
    }

    auth(data: AuthFormSchema): Promise<AuthResult> {
        return Auth(data.email, data.password);
    }

    refresh(): Promise<AuthResult> {
        return Refresh();
    }

    async logout(): Promise<void> {
        await Logout();
    }

    async resetPassword(data: ResetPasswordFormSchema): Promise<void> {
        await ResetPassword(data.email);
    }

    async changePassword(data: ChangePasswordFormSchema): Promise<void> {
        await ChangePassword(data.password);
    }
}

export const authService = new AuthService();
