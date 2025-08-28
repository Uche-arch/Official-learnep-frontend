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
            allowedOrigins: ['myapp.com', '*.myapp.com', '*.localdev.test'], // Include dev domain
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
                // Corrected destination URL
                destination: "https://app.localdev.test/organization/create",
                permanent: true,
            },
        ];
    },
};

export default nextConfig;