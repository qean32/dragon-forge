export { Icon as GraphIcon } from '@/assets/icon/glyph';

export function Crown() {
    return (
        <svg
            className="graph-crown"
            aria-hidden="true"
            width="36"
            height="32"
            viewBox="0 0 36 32"
            fill="currentColor"
        >
            <path d="M3 9.5 11.6 16 18 5l6.4 11L33 9.5 29.8 23H6.2zM6.5 25h23v2.8h-23z" />
            <circle cx="3" cy="7" r="2" />
            <circle cx="33" cy="7" r="2" />
            <circle cx="18" cy="3" r="2" />
        </svg>
    );
}
