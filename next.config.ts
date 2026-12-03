import type { NextConfig } from 'next';
const isolatedBuildDir = process.env.NEXT_DIST_DIR;
if (isolatedBuildDir && !/^\.next-[a-z0-9-]+$/i.test(isolatedBuildDir)) throw new Error('NEXT_DIST_DIR must be a repository-local .next-* directory');
const config: NextConfig = {
  poweredByHeader: false,
  turbopack: { root: process.cwd() },
  ...(isolatedBuildDir ? { distDir: isolatedBuildDir } : {}),
};
export default config;
