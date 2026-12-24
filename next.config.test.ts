import { expect, test } from 'vitest';
import config, { securityHeaders } from './next.config';

test('every path gets the security headers', async () => {
  expect(await config.headers?.()).toEqual([{ source: '/:path*', headers: securityHeaders }]);
  expect(securityHeaders.map((header) => header.key)).toEqual([
    'Content-Security-Policy',
    'X-Content-Type-Options',
    'Referrer-Policy',
    'X-Frame-Options',
    'Permissions-Policy',
  ]);
});

test('the content security policy names no other origin', () => {
  expect(securityHeaders[0].value).not.toMatch(/https?:|\*/);
});
