import { toast_ } from './toast';
import { authService } from '@/service/auth.service';

export interface ParsedError {
    code: string;
    message: string;
}

const WAILS_ERROR_RE = /^([A-Za-z]\w*):\s*([\s\S]*)$/;

export function parseWailsError(e: unknown): ParsedError {
    const raw = e instanceof Error ? e.message : String(e);
    const m = raw.match(WAILS_ERROR_RE);
    if (m) return { code: m[1], message: m[2] };
    return { code: 'Unknown', message: raw };
}

export interface HandleRequestOptions<T, R> {
    data: T;
    isActive?: () => boolean;
    fetch: (data: T) => Promise<R>;
    callback?: (data: R) => void;
    errcallback?: (error: ParsedError) => void;
}

let refreshing: ReturnType<typeof authService.refresh> | undefined;

function refreshSession() {
    refreshing ??= authService.refresh().finally(() => {
        refreshing = undefined;
    });
    return refreshing;
}

export async function handleRequest<T, R>({
    data,
    fetch,
    callback,
    errcallback,
    isActive = () => true,
}: HandleRequestOptions<T, R>): Promise<R | undefined> {
    const run = async (retried: boolean): Promise<R | undefined> => {
        try {
            if (!isActive()) return;
            const response = await fetch(data);
            if (!isActive()) return;
            callback?.(response);
            return response;
        } catch (err) {
            if (!isActive()) return;
            const parsed = parseWailsError(err);

            if (parsed.code === 'Unauthenticated' && !retried) {
                try {
                    await refreshSession();
                } catch {
                    if (!isActive()) return;
                    errcallback?.(parsed);
                    toast_(parsed.message);
                    return undefined;
                }
                return run(true);
            }

            errcallback?.(parsed);
            toast_(parsed.message);
            return undefined;
        }
    };

    return run(false);
}
