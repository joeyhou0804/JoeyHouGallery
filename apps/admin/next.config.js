/** @type {import('next').NextConfig} */
const nextConfig = {
  basePath: "/admin",
  transpilePackages: ["@joey/ui", "@joey/content"],
};

module.exports = nextConfig;
