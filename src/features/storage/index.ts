import { env } from 'cloudflare:workers';
import type { StorageProvider } from './provider';
import { createR2Storage } from './r2';

export type { StorageProvider } from './provider';

/**
 * Storage used before R2 is enabled on the Cloudflare account.
 * The public storefront can still run with bundled preview assets and D1;
 * reads miss cleanly and writes fail with an actionable message instead of
 * crashing the Worker because a binding is absent.
 */
function unavailableStorage(label: string): StorageProvider {
  return {
    async put(): Promise<void> {
      throw new Error(
        `${label} storage is not configured yet. Enable R2 in Cloudflare and bind the bucket before uploading files.`,
      );
    },
    async get() {
      return null;
    },
    async delete(): Promise<void> {},
  };
}

/** Returns the active storage provider (R2 today). Single switch point. */
export function getStorage(): StorageProvider {
  return env.BUCKET ? createR2Storage(env.BUCKET) : unavailableStorage('Product image');
}

/** Private deliverables. This bucket must never have r2.dev/custom-domain access. */
export function getFileStorage(): StorageProvider {
  return env.FILES ? createR2Storage(env.FILES) : unavailableStorage('Digital file');
}
