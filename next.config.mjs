/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    domains: ['avatars.githubusercontent.com'], // Existing domain configuration
  },
  webpack(config) {
    config.module.rules.push({
      test: /\.svg$/,
      use: ['@svgr/webpack'], // Add @svgr/webpack loader for SVGs
    });
    return config;
  },
};

export default nextConfig;
