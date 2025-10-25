/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    domains: ["localhost", "images.unsplash.com"], // แก้เพิ่ม domain รูปได้
  },
  env: {
    NEXT_PUBLIC_API_URL: "http://localhost:5000/api", // API backend
  },
};

module.exports = nextConfig;
