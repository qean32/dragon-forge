import type { ScenarioDetails, CardLink } from '@/model';

export type ScenarioAction =
    | { type: 'details'; details: ScenarioDetails }
    | { type: 'add'; title: string }
    | { type: 'rename'; id: number; title: string }
    | { type: 'remove'; id: number }
    | { type: 'reorder'; ids: number[] }
    | { type: 'attach' | 'detach'; id: number; cardId: number }
    | { type: 'save'; id: number; markdown: string };

export type ScenarioModal =
    { type: 'details' | 'add' | 'rename' | 'attach' } | { type: 'detach'; card: CardLink };
export type ApplyScenario = (action: ScenarioAction) => Promise<boolean>;
