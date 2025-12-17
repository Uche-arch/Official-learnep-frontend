import type { NextConfig } from "next";

const hostName = process.env.NEXT_PUBLIC_HOST_NAME || 'localdev.test';

const nextConfig: NextConfig = {
    output: 'standalone',
    allowedDevOrigins: ['localhost', `*.${hostName}`],
    reactStrictMode: true,
    env: {
        NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL ||
          'http://localhost:8000/api/v1/',
    },
    experimental: {
        serverActions: {
            allowedOrigins: [`${hostName}`, `*.${hostName}`],
        },
    },
    
    async redirects() {
        return [
            {
                source: "/organization/create",
                has: [
                    {
                        type: "host",
                        value: "(?!app\\.).+",
                    },
                ],
                destination: `https://app.${hostName}/organization/create`,
                permanent: true,
            },
        ];
    },
};

export default nextConfig;