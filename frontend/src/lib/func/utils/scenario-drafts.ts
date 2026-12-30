import type { Draft } from './scenario';
import { useUserStore } from '@/store/user';

// Только память текущего сеанса. Черновики переживают переход на карточку и обратно.
const drafts = new Map<number, Draft>();
function warn(event: BeforeUnloadEvent) {
    event.preventDefault();
    event.returnValue = true;
}
export function setDraft(chapterId: number, draft?: Draft) {
    if (draft) {
        drafts.set(chapterId, draft);
        window.addEventListener('beforeunload', warn);
    } else {
        drafts.delete(chapterId);
        if (!drafts.size) window.removeEventListener('beforeunload', warn);
    }
}
export const getDraft = (id: number) => drafts.get(id);

useUserStore.subscribe((state, previous) => {
    if (state.user?.id !== previous.user?.id) {
        drafts.clear();
        window.removeEventListener('beforeunload', warn);
    }
});
