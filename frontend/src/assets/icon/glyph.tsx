import type { SVGProps } from 'react';

const paths = {
    back: 'M20 12H4m7-7-7 7 7 7',
    link: 'M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7',
    graph: 'M9 6a3 3 0 1 1-6 0 3 3 0 0 1 6 0Zm12 6a3 3 0 1 1-6 0 3 3 0 0 1 6 0ZM9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0ZM9 7l6 4m-6 6 6-4',
    minus: 'M5 12h14',
    plus: 'M5 12h14M12 5v14',
    fit: 'M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5M9 9h6v6H9z',
    close: 'M6 6l12 12M6 18 18 6',
    arrow: 'M5 19 19 5M6 5h13v13',
    search: 'M18 10a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0Zm-2 6 5 5',
    check: 'M4 12l5 5L20 6',
    chat: 'M20 3H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h3v4l5-4h8a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2ZM7 8h10M7 12h6',
    play: 'M6 4v16l14-8z',
    edit: 'M4 20l5-1L21 7l-4-4L5 15zM14 6l4 4',
    flag: 'M5 21V4c6-5 8 4 15 0v10c-7 4-9-5-15 0',
    person: 'M16 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM4 21a8 7 0 0 1 16 0',
    diamond: 'M12 2l8 10-8 10-8-10zM12 7v10M8 12h8',
    trash: 'M3 6h18M9 6V3h6v3m-10 0 1 15h12l1-15m-9 4v7m4-7v7',
    refresh: 'M20 10a8 8 0 1 0-1 7m1-12v5h-5',
    book: 'M4 19V5a3 3 0 0 1 3-3h13v16H7a2 2 0 1 0 0 4h13M8 2v16M12 7h5m-5 4h3',
    chapter: 'M5 3h10l4 4v14H5zM14 3v6h5M9 13h6m-6 4h4',
    cards: 'M8 5h12v16H8zM5 18H3V2h12v1m-4 9 2-2 2 2 1-1 2 3h-7z',
    up: 'm6 15 6-6 6 6',
    down: 'm6 9 6 6 6-6',
    eye: 'M2 12Q12 -3 22 12 12 27 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',
    split: 'M3 4h18v16H3zM12 4v16',
    save: 'M4 3h13l4 4v14H4zM8 3v6h8V3M8 21v-7h9v7',
    clip: 'm19 11-8 8a5 5 0 0 1-7-7l9-9a4 4 0 0 1 6 6l-9 9a2 2 0 0 1-3-3l8-8',
    home: 'M3 10 12 3l9 7v11h-7v-7h-4v7H3z',
    info: 'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM12 11v6m0-10v.2',
    users: 'M14 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM3 20a7 6 0 0 1 14 0m0-16a4 4 0 0 1 0 8m2 3q3 1 3 5',
    tag: 'M3 3h8l10 10-8 8L3 11zM8 7a1 1 0 1 0 0 2 1 1 0 0 0 0-2Z',
    grid: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
    stats: 'M4 20v-6h3v6zM11 20V4h3v16zM18 20V9h3v11z',
    layers: 'm2 7 10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',
    logout: 'M10 3H4v18h6m-1-9h12m-5-5 5 5-5 5',
    map: 'M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2zM9 3v16m6-14v16',
    sword: 'M19 3h2v4L9 18l-3-3L17 3zM4 12l8 8m-5-3-4 4',
    shield: 'M12 2 4 5v6q0 7 8 11 8-4 8-11V5zM12 6v11',
    beast: 'm4 3 6 5h4l6-5-1 11-7 8-7-8zM8 12l2 1m6-1-2 1m-3 4h2',
    flask: 'M8 3h8m-6 0v7l-6 9q-1 2 2 2h12q3 0 2-2l-6-9V3M8 14h8',
    gem: 'M3 9l5-6h8l5 6-9 12zM3 9h18M8 9l4 12 4-12-4-6z',
    magic: 'M11 3q0 9 8 10-8 1-8 9-1-8-9-9 8-1 9-10ZM19 2v6m-3-3h6',
    hammer: 'm10 3 6 1 6 6-5 5-9-9zM12 11 3 19l2 2 9-8',
    left: 'm15 6-6 6 6 6',
    right: 'm9 6 6 6-6 6',
    star: 'm12 2 3 6.5 7 .9-5 5 .9 7-5.9-3.5-6 3.5 1-7-5-5 7-.9z',
    alert: 'M12 3 2 21h20ZM12 10v4m0 3v.2',
    upload: 'M12 16V3L7 8m5-5 5 5M3 15v6h18v-6',
    copy: 'M8 8h13v13H8zM4 16H3V3h13v1',
    filter: 'M3 6h18M6 12h12m-9 6h6',
    download: 'M12 3v13l5-5m-5 5-5-5M4 17v4h16v-4',
    image: 'M3 4h18v16H3zM3 17l6-6 5 5 3-3 4 4M15 8v.2',
};
export type IconName = keyof typeof paths;
type Props = Omit<SVGProps<SVGSVGElement>, 'name'> & { name: IconName; size?: number };

export function Icon({ name, size = 18, ...props }: Props) {
    return (
        <svg
            width={size}
            height={size}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
            focusable="false"
            aria-hidden="true"
            {...props}
        >
            <path d={paths[name]} />
        </svg>
    );
}

export function glyph(name: IconName) {
    return function Glyph(props: Omit<Props, 'name'>) {
        return <Icon name={name} {...props} />;
    };
}
