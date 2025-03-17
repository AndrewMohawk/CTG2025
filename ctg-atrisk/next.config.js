/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    domains: ['pbs.twimg.com'],
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'pbs.twimg.com',
        pathname: '/profile_images/**',
      },
    ],
    unoptimized: true, // Disable image optimization to avoid timeouts
  },
  experimental: {
    serverActions: {
      allowedOrigins: ['localhost:3000', 'cryptothegame.com', 'ctg-atrisk.andrewmohawk.xyz'],
    },
  },
  // Add output configuration for Docker
  output: 'standalone',
};

module.exports = nextConfig; 