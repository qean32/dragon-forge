import { useState, type ReactNode } from 'react';
import { Icon, type IconName } from '@/assets/icon';
import { getStaticUrl } from '@/lib/func/get-static-url';
import type { Card } from '@/model';

const subjects = {
    person: 0,
    beast: 1,
    sword: 2,
    map: 3,
    shield: 4,
    flask: 5,
    gem: 6,
    magic: 7,
    chapter: 8,
    flag: 9,
    hammer: 10,
    book: 11,
    captain: 12,
    mage: 13,
    rogue: 14,
    spirit: 15,
    smith: 16,
    troll: 17,
    port: 18,
    marsh: 19,
    mine: 20,
    widow: 21,
    axe: 22,
    staff: 23,
    bow: 24,
    cloak: 25,
    reed: 26,
    bell: 27,
    coal: 28,
    lantern: 29,
    rune: 30,
    vial: 31,
} as const;
export type Artwork = keyof typeof subjects;
const categories: Record<string, Artwork & IconName> = {
    персонаж: 'person',
    существо: 'beast',
    оружие: 'sword',
    карта: 'map',
    локация: 'map',
    броня: 'shield',
    зелье: 'flask',
    ресурс: 'gem',
    заклинание: 'magic',
    квест: 'chapter',
    фракция: 'flag',
    рецепт: 'hammer',
    механика: 'book',
    предмет: 'sword',
    вид: 'map',
    монстр: 'beast',
};
export function categoryArt(category?: string): Artwork & IconName {
    const key = category?.trim().toLowerCase() ?? '';
    return Object.prototype.hasOwnProperty.call(categories, key) ? categories[key] : 'book';
}

const motifs: readonly [RegExp, Artwork][] = [
    [/кузнец|ярек/i, 'smith'],
    [/тролль/i, 'troll'],
    [/порт свободы|город|гавань/i, 'port'],
    [/серые топи|болото/i, 'marsh'],
    [/соляной штрек|шахта/i, 'mine'],
    [/вдова/i, 'widow'],
    [/топор|ломатель свай/i, 'axe'],
    [/посох|мерная трость/i, 'staff'],
    [/тихий плёс|лук /i, 'bow'],
    [/плащ/i, 'cloak'],
    [/тростник/i, 'reed'],
    [/бронзовый язык|два удара/i, 'bell'],
    [/уголь/i, 'coal'],
    [/фонарь/i, 'lantern'],
    [/тёплый круг|оберег/i, 'rune'],
    [/сухой прилив|эликсир/i, 'vial'],
    [/мара соль|старшина|капитанша/i, 'captain'],
    [/эльдрин|чародей|маг-советник|волшебник/i, 'mage'],
    [/^лис |плут|подмастерье/i, 'rogue'],
    [/дух|звонарь|призрак/i, 'spirit'],
    [/волк|зверь/i, 'beast'],
    [/громобой|воин/i, 'person'],
];
// The compact chapter links and adjacent graph nodes can omit their category.
type CoverData = Pick<Card, 'name' | 'label'> &
    Partial<Pick<Card, 'category' | 'gallery' | 'subCategory' | 'subtitle'>>;
export function cardArt(card: CoverData): Artwork {
    const name = card.name?.toLowerCase() ?? '';
    const hint = name + ' ' + (card.subCategory?.name ?? '') + ' ' + (card.subtitle ?? '');
    const match = motifs.find(([pattern]) => pattern.test(hint));
    if (match) return match[1];
    if (card.category?.name) return categoryArt(card.category.name);
    if (/закалка|варка|выпарив/i.test(hint)) return 'hammer';
    if (/меч|клинок|топор|лук |посох/i.test(hint)) return 'sword';
    if (/порт |штрек|маяк|топи|створ/i.test(name)) return 'map';
    if (/плащ|чешуя|броня/i.test(hint)) return 'shield';
    if (/взвар|бальзам|эликсир|сухой прилив/i.test(hint)) return 'flask';
    if (/уголь|синежильник|тростник|слёзы/i.test(name)) return 'gem';
    return 'book';
}

export function Illustration({ art }: { art: Artwork }) {
    const index = subjects[art];
    const tile = index % 16;
    return (
        <span aria-hidden="true" className="engraving" data-set={index >= 16 ? 'harbor' : 'chronicle'}>
            <span
                style={{
                    backgroundPosition:
                        ((tile % 4) * 100) / 3 + '% ' + (Math.floor(tile / 4) * 100) / 3 + '%',
                }}
            />
        </span>
    );
}

type ImageProps = { src?: string; alt: string; fallback?: ReactNode; priority?: boolean; className?: string };
export function Media({ src, alt, fallback, priority = false, className = '' }: ImageProps) {
    const [status, setStatus] = useState<{ src: string; failed: boolean }>();
    const current = status?.src === src ? status : undefined;
    return (
        <span className={'media-frame ' + className} data-loading={!!src && !current}>
            {src && !current?.failed ? (
                <img
                    src={src}
                    key={src}
                    alt={alt}
                    loading={priority ? 'eager' : 'lazy'}
                    fetchPriority={priority ? 'high' : 'auto'}
                    decoding="async"
                    draggable={false}
                    onLoad={() => setStatus({ src, failed: false })}
                    onError={() => setStatus({ src, failed: true })}
                />
            ) : (
                (fallback ?? (
                    <span
                        className="media-missing"
                        role={alt ? 'img' : undefined}
                        aria-label={alt ? 'Изображение недоступно — ' + alt : undefined}
                    >
                        <Icon name="image" size={24} />
                    </span>
                ))
            )}
        </span>
    );
}
export function Cover({ card, priority = false }: { card: CoverData; priority?: boolean }) {
    const src = card.label?.trim() || card.gallery?.[0]?.trim();
    return (
        <Media
            src={src ? getStaticUrl(src) : undefined}
            alt=""
            priority={priority}
            fallback={<Illustration art={cardArt(card)} />}
        />
    );
}
