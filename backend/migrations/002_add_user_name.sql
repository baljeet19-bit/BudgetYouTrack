-- Older installations may already have the optional name column.
SET @add_user_name = IF(
  EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = DATABASE() AND table_name = 'users' AND column_name = 'name'
  ),
  'DO 0',
  'ALTER TABLE users ADD COLUMN name VARCHAR(255) CHARACTER SET utf8mb4 NULL'
);
PREPARE add_user_name FROM @add_user_name;
EXECUTE add_user_name;
DEALLOCATE PREPARE add_user_name;
