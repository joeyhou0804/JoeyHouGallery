/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: ["@joey/ui", "@joey/content"],
  async rewrites() {
    const admin = process.env.NODE_ENV === 'development' ? 'http://localhost:3000' : 'https://joey-hou-gallery-admin.vercel.app';
    return { beforeFiles: [
      { source: '/admin', destination: `${admin}/admin` },
      { source: '/admin/:path*', destination: `${admin}/admin/:path*` },
    ] };
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'res.cloudinary.com',
      },
      {
        protocol: 'https',
        hostname: 'i.ytimg.com',
      },
    ],
  },
};

module.exports = nextConfig;
