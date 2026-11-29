-- Admin Blog permissions (lib/auth/permissions.ts): the Editor (catalog / content) and
-- Manager presets get blog:read + blog:write. Super Admin has every permission already.
UPDATE "StaffRole"
SET "permissions" = ARRAY(SELECT DISTINCT unnest("permissions" || ARRAY['blog:read', 'blog:write']))
WHERE "id" IN ('role_editor', 'role_manager');
