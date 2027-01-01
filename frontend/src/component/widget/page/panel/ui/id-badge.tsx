interface Props {
    id: number | string;
}

export const IdBadge = ({ id }: Props) => (
    <span className="rounded-md bg-dark-primary/70 px-1.5 py-0.5 font-mono text-[10px]">#{id}</span>
);
