import { createRequire } from 'node:module';
export const ENGINE_VERSION = createRequire(import.meta.url)('../package.json').version;
