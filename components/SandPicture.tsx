import { still } from '@/lib/images';

/** A still sand object. Its edges fade into the page, so it seems to stand on it. */
export function SandPicture({ id, sizes, first = false }: { id: string; sizes: string; first?: boolean }) {
  const picture = still(id);
  return (
    // Plain <img>: the files are already cut to three widths and compressed when they are drawn.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      className="sand"
      src={picture.src}
      srcSet={picture.srcSet}
      sizes={sizes}
      width={picture.width}
      height={picture.height}
      alt={picture.alt}
      loading={first ? 'eager' : 'lazy'}
      fetchPriority={first ? 'high' : undefined}
      decoding="async"
    />
  );
}
