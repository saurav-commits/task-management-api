module.exports = class CreateRefreshTokens1755778800000 {
  async up(queryRunner) {
    await queryRunner.query(`
      CREATE TABLE refresh_tokens (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id UUID NOT NULL,
        token_hash VARCHAR(255) NOT NULL UNIQUE,
        expires_at TIMESTAMPTZ NOT NULL,
        revoked_at TIMESTAMPTZ,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

        CONSTRAINT fk_refresh_tokens_user
          FOREIGN KEY (user_id)
          REFERENCES users(id)
          ON DELETE CASCADE
      );
    `);

    // Used when finding valid refresh tokens for a user during refresh/logout.
    await queryRunner.query(`
      CREATE INDEX idx_refresh_tokens_user_id
      ON refresh_tokens(user_id);
    `);

    // Helps identify active, non-revoked tokens efficiently.
    await queryRunner.query(`
      CREATE INDEX idx_refresh_tokens_active
      ON refresh_tokens(user_id, expires_at)
      WHERE revoked_at IS NULL;
    `);
  }

  async down(queryRunner) {
    await queryRunner.query(`
      DROP TABLE IF EXISTS refresh_tokens;
    `);
  }
};