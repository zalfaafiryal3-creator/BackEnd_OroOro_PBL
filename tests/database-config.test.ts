import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { validateCentralDatabaseUrl } from '../src/config/databaseUrl';

describe('validasi URL MySQL pusat', () => {
  it('menerima MySQL hosted dengan hostname provider', () => {
    assert.doesNotThrow(() =>
      validateCentralDatabaseUrl(
        'mysql://pasaroro_app:encoded%40password@mysql.cluster.provider.example:3306/pasar_oro-oro_dowo',
        'production',
      ),
    );
    assert.doesNotThrow(() =>
      validateCentralDatabaseUrl(
        'mysql://pasaroro_app:encoded%40password@100.64.0.10:3306/pasar_oro-oro_dowo',
        'production',
      ),
    );
  });

  it('menolak SQLite dan host loopback di production, tetapi mengizinkan DB lokal saat development', () => {
    assert.throws(() => validateCentralDatabaseUrl('file:./dev.db'), /MySQL/);
    assert.throws(
      () => validateCentralDatabaseUrl('mysql://pasaroro_app:secret@127.0.0.1:3306/pasar', 'production'),
      /production/,
    );
    assert.throws(
      () => validateCentralDatabaseUrl('mysql://pasaroro_app:secret@localhost:3306/pasar', 'production'),
      /production/,
    );
    assert.doesNotThrow(() =>
      validateCentralDatabaseUrl('mysql://pasaroro_app:secret@localhost:3306/pasar', 'development'),
    );
    assert.throws(
      () => validateCentralDatabaseUrl('mysql://pasaroro_app:secret@0.0.0.0:3306/pasar', 'development'),
      /production/,
    );
  });

  it('mengizinkan user root dan menolak koneksi tanpa password atau database', () => {
    assert.doesNotThrow(() =>
      validateCentralDatabaseUrl('mysql://root:secret@mysql.cluster.provider.example:3306/pasar'),
    );
    assert.throws(
      () => validateCentralDatabaseUrl('mysql://pasaroro_app:@mysql.cluster.provider.example:3306/pasar'),
      /password/,
    );
    assert.throws(
      () => validateCentralDatabaseUrl('mysql://pasaroro_app:secret@mysql.cluster.provider.example:3306/'),
      /Nama database/,
    );
  });
});
