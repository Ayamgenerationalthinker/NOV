import { revalidateTag, unstable_cache } from 'next/cache';
import { ProductService } from '@/services/product/product.service';
import { TestimonialService } from '@/services/testimonial/testimonial.service';

/**
 * Shop pages read the catalogue through this 5-minute cache instead of the database on every
 * visit. That keeps the (free-tier) database asleep most of the time, and if the database is
 * briefly unavailable, visitors still get the last good copy. Admin changes clear it at once.
 */
export const CATALOG_TAG = 'catalog';
const FIVE_MINUTES = 300;

export const getCachedPublishedProducts = unstable_cache(
  () => ProductService.getPublishedProducts({ page: 1, limit: 48, sort: 'newest' }),
  ['catalog-published-48'],
  { revalidate: FIVE_MINUTES, tags: [CATALOG_TAG] },
);

export const getCachedProductBySlug = unstable_cache((slug: string) => ProductService.getProductBySlug(slug), ['catalog-product'], {
  revalidate: FIVE_MINUTES,
  tags: [CATALOG_TAG],
});

export const getCachedStories = unstable_cache(() => TestimonialService.getPublished(), ['catalog-stories'], {
  revalidate: FIVE_MINUTES,
  tags: [CATALOG_TAG],
});

/** Call after any admin change to products, their files or reader stories. Never throws. */
export function refreshCatalog() {
  try {
    revalidateTag(CATALOG_TAG, { expire: 0 });
  } catch (error) {
    console.error('Could not refresh the catalogue cache:', error);
  }
}
