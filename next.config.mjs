const apiUrl = process.env.API_URL || 'http://localhost:5000';

const nextConfig = {
  // The browser only ever talks to this site, so the auth cookie is "first-party".
  async rewrites() {
    return [{ source: '/api/:path*', destination: `${apiUrl}/api/:path*` }];
  },
};

export default nextConfig;
