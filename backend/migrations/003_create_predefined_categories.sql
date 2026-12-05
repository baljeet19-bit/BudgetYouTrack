CREATE TABLE IF NOT EXISTS predefined_categories (
  id VARCHAR(12) CHARACTER SET ascii COLLATE ascii_bin NOT NULL PRIMARY KEY,
  name VARCHAR(255) CHARACTER SET ascii NOT NULL UNIQUE
) ENGINE=InnoDB;

INSERT INTO predefined_categories (id, name) VALUES
  ('food', 'Food'),
  ('housing', 'Housing'),
  ('transport', 'Transport'),
  ('shopping', 'Shopping'),
  ('salary', 'Salary'),
  ('work', 'Work'),
  ('other', 'Other')
ON DUPLICATE KEY UPDATE id = predefined_categories.id;
