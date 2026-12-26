import { jwtDecode } from 'jwt-decode';

export function decodeJwt<T extends object>(token: string) {
    if (!token || typeof token !== 'string') {
        throw new Error('Token must be a non-empty string');
    }

    try {
        return jwtDecode<T>(token);
    } catch (error) {
        throw new Error(`Invalid JWT: ${error}`);
    }
}
