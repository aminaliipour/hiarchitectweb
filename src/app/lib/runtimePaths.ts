import path from 'path';

/**
 * Returns the application root directory at runtime without triggering
 * Turbopack's compile-time static file globbing across large runtime upload
 * directories (such as 10,000+ project images inside public/images/projects).
 */
export function getRuntimeRootDir(): string {
  const envRoot = process.env.APP_ROOT_DIR;
  if (envRoot) {
    return path.resolve(envRoot);
  }
  const getCwd = Reflect.get(process, 'cwd') as () => string;
  return getCwd.call(process);
}

/**
 * Resolves a path strictly within `public/<sandboxSegments...>` and verifies
 * the directory boundary (`sandboxRoot + path.sep`) to prevent path traversal.
 * Returns `null` if the resolved path escapes the sandbox directory.
 */
export function resolvePublicSubpath(
  sandboxSegments: string[],
  ...targetSegments: string[]
): string | null {
  const sandboxRoot = path.resolve(getRuntimeRootDir(), 'public', ...sandboxSegments);
  const cleanedTargets = targetSegments.map((seg) => seg.replace(/^[/\\]+/, ''));
  const resolved = path.resolve(sandboxRoot, ...cleanedTargets);

  if (resolved === sandboxRoot || resolved.startsWith(sandboxRoot + path.sep)) {
    return resolved;
  }

  return null;
}

