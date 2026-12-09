import type { CSSProperties, Ref } from 'react';
import { asset } from '@/lib/site';

type Props = {
  /** path without width/extension, e.g. /media/covers/mood */
  base: string;
  widths: number[];
  sizes: string;
  alt: string;
  width: number;
  height: number;
  priority?: boolean;
  className?: string;
  imgClassName?: string;
  style?: CSSProperties;
  draggable?: boolean;
  ref?: Ref<HTMLImageElement>;
};

export function Picture({
  base,
  widths,
  sizes,
  alt,
  width,
  height,
  priority,
  className,
  imgClassName,
  style,
  draggable = false,
  ref,
}: Props) {
  const root = asset(base);
  const set = (ext: string) => widths.map((w) => `${root}-${w}.${ext} ${w}w`).join(', ');
  const fallback = `${root}-${widths[Math.min(1, widths.length - 1)]}.webp`;
  return (
    <picture className={className} style={style}>
      <source type="image/avif" srcSet={set('avif')} sizes={sizes} />
      <source type="image/webp" srcSet={set('webp')} sizes={sizes} />
      <img
        ref={ref}
        src={fallback}
        alt={alt}
        width={width}
        height={height}
        loading={priority ? 'eager' : 'lazy'}
        decoding="async"
        fetchPriority={priority ? 'high' : 'auto'}
        className={imgClassName}
        draggable={draggable}
      />
    </picture>
  );
}

export const COVER_WIDTHS = [480, 960, 1440];

export function coverBase(slug: string) {
  return `/media/covers/${slug}`;
}

export function coverSrc(slug: string, w: 480 | 960 | 1440 = 960, ext: 'webp' | 'avif' = 'webp') {
  return asset(`/media/covers/${slug}-${w}.${ext}`);
}

type CoverProps = Omit<Props, 'base' | 'widths' | 'width' | 'height'> & { slug: string };

export function Cover({ slug, ...rest }: CoverProps) {
  return <Picture base={coverBase(slug)} widths={COVER_WIDTHS} width={2000} height={2000} {...rest} />;
}
