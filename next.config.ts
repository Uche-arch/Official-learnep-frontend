import type { NextConfig } from "next";

const nextConfig: NextConfig = {
    allowedDevOrigins: ['localhost', '*.localdev.test'],
    reactStrictMode: true,
    env: {
        NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL ||
            'http://localhost:8000/api/v1/',
    },
    experimental: {
        serverActions: {
            // for prod: set allowed origins
            allowedOrigins: ['myapp.com', '*.myapp.com'],
        },
    },
};

export default nextConfig;