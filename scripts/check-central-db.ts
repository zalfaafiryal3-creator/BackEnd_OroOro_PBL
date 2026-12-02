import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import { validateCentralDatabaseUrl } from '../src/config/databaseUrl';

async function checkCentralDatabase(): Promise<void> {
  validateCentralDatabaseUrl();
  const prisma = new PrismaClient();

  try {
    await prisma.$connect();
    await prisma.$queryRaw`SELECT 1`;
    console.info('Koneksi MySQL pusat melalui Tailscale berhasil.');
  } catch (error) {
    const errorName = error instanceof Error ? error.name : 'UnknownError';
    console.error(`Koneksi MySQL pusat gagal (${errorName}). Periksa Tailscale, firewall, user, dan DATABASE_URL.`);
    process.exitCode = 1;
  } finally {
    await prisma.$disconnect();
  }
}

checkCentralDatabase().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : 'Konfigurasi database tidak valid.';
  console.error(`Pemeriksaan database gagal: ${message}`);
  process.exitCode = 1;
});
