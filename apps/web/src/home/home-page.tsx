import type { SiteContent } from '@joey/content';
import { VariantC } from './home-index-prototype';
import './home-prototype.css';
import './home-index-prototype.css';

/** The selected collection design is now the public homepage. */
export function HomePage({ content }: { content: SiteContent }) {
  return (
    <div className="gallery-prototype gp-variant-C">
      <VariantC content={content} />
    </div>
  );
}
