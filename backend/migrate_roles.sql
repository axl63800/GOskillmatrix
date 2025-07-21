-- Migration pour ajouter la colonne roles en json
ALTER TABLE users ADD COLUMN IF NOT EXISTS roles json DEFAULT '["USER"]'::json;
