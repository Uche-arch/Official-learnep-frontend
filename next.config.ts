import type { NextConfig } from "next";

const hostName = process.env.NEXT_PUBLIC_HOST_NAME || 'localdev.test';

const nextConfig: NextConfig = {
    output: 'standalone',
    allowedDevOrigins: ['localhost', `*.${hostName}`],
    reactStrictMode: true,
    experimental: {
        serverActions: {
            allowedOrigins: [`${hostName}`, `*.${hostName}`],
        },
    },
};

export default nextConfig;