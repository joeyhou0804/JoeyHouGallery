import { describe, expect, it } from 'vitest';
import { previewImageSources } from '@joey/ui';

describe('homepage preview images', () => {
  it('delivers responsive WebP thumbnails without changing the original asset path', () => {
    const original = 'https://res.cloudinary.com/gallery/image/upload/v123456/works/My%20Art.png';
    const result = previewImageSources(original);
    expect(result.src).toBe(
      'https://res.cloudinary.com/gallery/image/upload/c_limit,w_640,f_webp,q_auto/v123456/works/My%20Art.png',
    );
    expect(result.srcSet?.split(', ')).toHaveLength(4);
    expect(result.srcSet).toContain('w_320,f_webp,q_auto/v123456/works/My%20Art.png 320w');
    expect(result.srcSet).toContain('w_1280,f_webp,q_auto/v123456/works/My%20Art.png 1280w');
  });

  it.each([
    '/titles/character_art.png',
    'https://i.ytimg.com/vi/example/hqdefault.jpg',
    'https://res.cloudinary.com/gallery/image/upload/s--signature--/v123/work.png',
    'https://res.cloudinary.com/gallery/image/upload/c_crop,w_200/v123/work.png',
    undefined,
  ])('preserves unsupported or already-transformed sources: %s', (src) => {
    expect(previewImageSources(src)).toEqual({ src });
  });
});
