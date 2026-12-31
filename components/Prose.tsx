import { createElement, type ComponentProps, type ComponentType } from 'react';
import { getMdxModule } from '@/lib/mdx/generated';
import type { ContentType } from '@/lib/content';

/** A table wider than the phone scrolls on its own, and the keyboard can reach it. */
function Table(props: ComponentProps<'table'>) {
  return (
    <div className="scroll" role="region" aria-label="Table" tabIndex={0}>
      <table {...props} />
    </div>
  );
}

const PARTS = { table: Table };

/** A page's words, compiled from MDX at build time (scripts/build-mdx-modules.ts). */
export function Prose({ type, slug }: { type: ContentType; slug: string }) {
  const body = getMdxModule(type, slug) as ComponentType<{ components: typeof PARTS }> | null;
  return body ? <div className="prose">{createElement(body, { components: PARTS })}</div> : null;
}
