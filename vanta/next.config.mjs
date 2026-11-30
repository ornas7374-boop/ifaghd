/** @type {import('next').NextConfig} */
const isExport = process.env.EXPORT === '1';
const nextConfig = {
  reactStrictMode: false,
  // EXPORT=1 → fully static, relative-path build (single-folder hosting / artifact)
  ...(isExport ? { output: 'export', assetPrefix: './', images: { unoptimized: true } } : {}),
};
export default nextConfig;
