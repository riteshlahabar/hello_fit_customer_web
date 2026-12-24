// Lets `node --test` load the site's own TypeScript: `@/x` and `./x`, both
// without an extension, as the Next.js build resolves them.
import { existsSync } from 'node:fs';
import { registerHooks } from 'node:module';
import { fileURLToPath } from 'node:url';

const SRC = new URL('../src/', import.meta.url);

registerHooks({
  resolve(specifier, context, next) {
    const url = specifier.startsWith('@/')
      ? new URL(`${specifier.slice(2)}.ts`, SRC)
      : specifier.startsWith('.') && context.parentURL
        ? new URL(`${specifier}.ts`, context.parentURL)
        : null;

    return next(url && existsSync(fileURLToPath(url)) ? url.href : specifier, context);
  },
});
