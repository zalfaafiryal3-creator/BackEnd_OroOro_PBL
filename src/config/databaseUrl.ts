import { isIP } from 'node:net';

function isLocalHost(hostname: string): boolean {
  const host = hostname.replace(/^\[|\]$/g, '').toLowerCase().replace(/\.$/, '');

  if (
    host === 'localhost' ||
    host.endsWith('.localhost') ||
    host === 'localhost.localdomain'
  ) {
    return true;
  }

  if (isIP(host) === 4) {
    return host.split('.')[0] === '127' || host === '0.0.0.0';
  }

  return isIP(host) === 6 &&
    (host === '::1' || host === '::' || host.startsWith('::ffff:7f'));
}

export function validateCentralDatabaseUrl(
  value = process.env.DATABASE_URL,
  environment = process.env.NODE_ENV ?? 'development',
): URL {
  if (!value) {
    throw new Error('DATABASE_URL belum dikonfigurasi.');
  }

  let url: URL;
  try {
    url = new URL(value);
  } catch {
    throw new Error('DATABASE_URL bukan URL koneksi MySQL yang valid.');
  }

  if (url.protocol !== 'mysql:') {
    throw new Error('Database bersama wajib menggunakan provider MySQL.');
  }

  const host = url.hostname.replace(/^\[|\]$/g, '').toLowerCase().replace(/\.$/, '');
  const isUnspecifiedAddress = host === '0.0.0.0' || host === '::';
  if (isUnspecifiedAddress || (isLocalHost(url.hostname) && environment === 'production')) {
    throw new Error('Host database lokal hanya diizinkan saat development; production wajib memakai host database hosted.');
  }

  if (!url.username || !url.password) {
    throw new Error('DATABASE_URL wajib memakai akun aplikasi dengan password.');
  }

  let username: string;
  try {
    username = decodeURIComponent(url.username);
  } catch {
    throw new Error('Username pada DATABASE_URL tidak valid.');
  }

  if (username.toLowerCase() === 'root') {
    throw new Error('Backend tidak boleh terhubung menggunakan akun MySQL root.');
  }

  if (!url.pathname || url.pathname === '/') {
    throw new Error('Nama database pada DATABASE_URL wajib diisi.');
  }

  return url;
}
