/** @type {import('next').NextConfig} */
const isStandalone = process.env.BUILD_STANDALONE === "true";

const nextConfig = {
  // Enable standalone output for Docker / Hostinger VPS deployments;
  // Vercel uses its native Next.js build pipeline automatically.
  ...(isStandalone ? { output: "standalone" } : {}),

  // Keep images unoptimized so they work cleanly on both Vercel Free Tier
  // (without hitting Image Optimization quotas) and Hostinger hosting.
  images: {
    unoptimized: true,
  },

  poweredByHeader: false,
};

export default nextConfig;
