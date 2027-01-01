interface Props {
    name?: string;
    className?: string;
}

export const Initial = ({ name, className = '' }: Props) => {
    const letter = name?.trim()?.[0];

    if (!letter) return null;

    return (
        <span
            className={`text-lg font-semibold leading-none tracking-tight ${className}`}
            aria-hidden="true"
        >
            {letter}
        </span>
    );
};
