-- Kolom profil mungkin sudah ada pada database yang sebelumnya disinkronkan dengan db push.
SET @has_phone = (
  SELECT COUNT(*)
  FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA = DATABASE()
    AND TABLE_NAME = 'User'
    AND COLUMN_NAME = 'phone'
);
SET @phone_ddl = IF(
  @has_phone = 0,
  CONCAT(
    'ALTER TABLE `User` ADD COLUMN `phone` VARCHAR(191) NOT NULL DEFAULT ',
    QUOTE('')
  ),
  'SELECT 1'
);
PREPARE add_user_phone FROM @phone_ddl;
EXECUTE add_user_phone;
DEALLOCATE PREPARE add_user_phone;

SET @has_status = (
  SELECT COUNT(*)
  FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA = DATABASE()
    AND TABLE_NAME = 'User'
    AND COLUMN_NAME = 'status'
);
SET @status_ddl = IF(
  @has_status = 0,
  CONCAT(
    'ALTER TABLE `User` ADD COLUMN `status` VARCHAR(191) NOT NULL DEFAULT ',
    QUOTE('Aktif')
  ),
  'SELECT 1'
);
PREPARE add_user_status FROM @status_ddl;
EXECUTE add_user_status;
DEALLOCATE PREPARE add_user_status;
