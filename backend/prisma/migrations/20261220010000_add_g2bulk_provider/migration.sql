INSERT INTO "providers" ("id", "slug", "name", "apiBaseUrl", "isActive", "updatedAt")
VALUES ('ca48bd43-4fdc-4d71-a3ca-494b9c8bb546', 'g2bulk', 'G2Bulk', 'https://api.g2bulk.com', false, CURRENT_TIMESTAMP)
ON CONFLICT ("slug") DO NOTHING;
