ALTER TABLE users ALTER COLUMN password DROP NOT NULL;
ALTER TABLE users ADD COLUMN google_subject VARCHAR(255);
CREATE UNIQUE INDEX uq_users_google_subject ON users(google_subject) WHERE google_subject IS NOT NULL;
UPDATE users SET email=lower(trim(email));
CREATE UNIQUE INDEX uq_users_email_normalized ON users(lower(trim(email)));
