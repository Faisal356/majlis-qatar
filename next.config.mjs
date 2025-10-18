import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin();

/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "http",
        hostname: "13.126.124.158",
        port: "5002",
        pathname: "/uploads/**",
      },
      {
        protocol: "http",
        hostname: "13.126.124.158",
        port: "5001",
        pathname: "/uploads/**",
      },
      {
        protocol: "https",
        hostname: "majlis-dev-s3.s3.me-south-1.amazonaws.com",
        pathname: "/public/**",
      },
      {
        protocol: "https",
        hostname: "lh3.googleusercontent.com",
        pathname: "/**", // 👈 fixed for Google profile images
      },
      {
        protocol:"https",
        hostname:"https://www.redditstatic.com",
        pathname:"/**"
      }
    ],
  },
};

export default withNextIntl(nextConfig);
