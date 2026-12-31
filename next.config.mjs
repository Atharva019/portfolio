/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Postgres reads the CA path from DATABASE_URL at runtime.
  outputFileTracingIncludes: { "/*": ["./lib/supabase-ca.crt"] },
};

export default nextConfig;
