import { Icon } from "@/assets/icon";
import { getStaticUrl } from "@/lib/func";
import { Card } from "@/model";
import { ReactNode, useState } from "react";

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

type CoverData = Pick<Card, 'name' | 'label'> &
    Partial<Pick<Card, 'category' | 'gallery' | 'subCategory' | 'subtitle'>>;

export function Cover({ card, priority = false }: { card: CoverData; priority?: boolean }) {
    const src = card.label?.trim() || card.gallery?.[0]?.trim();
    return (
        <Media
            src={src ? getStaticUrl(src) : undefined}
            alt=""
            priority={priority}
            fallback={<></>}
        />
    );
}
