const { MigrationInterface, QueryRunner } = require("typeorm");

module.exports = class CreateFoundationTables1755778600000 {
  async up(queryRunner) {
    // Required for PostgreSQL UUID generation via gen_random_uuid().
    await queryRunner.query(`
      CREATE EXTENSION IF NOT EXISTS "pgcrypto";
    `);

    // Task status enum required by the assignment.
    await queryRunner.query(`
      CREATE TYPE task_status AS ENUM (
        'todo',
        'in_progress',
        'review',
        'done'
      );
    `);

    // Task priority enum required by the assignment.
    await queryRunner.query(`
      CREATE TYPE task_priority AS ENUM (
        'low',
        'medium',
        'high',
        'urgent'
      );
    `);

    await queryRunner.query(`
      CREATE TABLE users (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        email VARCHAR(255) NOT NULL UNIQUE,
        password_hash VARCHAR(255) NOT NULL,
        name VARCHAR(150) NOT NULL,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `);

    // Frequently queried during login.
    await queryRunner.query(`
      CREATE INDEX idx_users_email ON users(email);
    `);

    await queryRunner.query(`
      CREATE TABLE organizations (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        name VARCHAR(150) NOT NULL,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `);

    await queryRunner.query(`
      CREATE TABLE org_members (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        org_id UUID NOT NULL,
        user_id UUID NOT NULL,
        role VARCHAR(20) NOT NULL
          CHECK (role IN ('org_admin', 'member')),
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

        CONSTRAINT fk_org_members_org
          FOREIGN KEY (org_id)
          REFERENCES organizations(id)
          ON DELETE CASCADE,

        CONSTRAINT fk_org_members_user
          FOREIGN KEY (user_id)
          REFERENCES users(id)
          ON DELETE CASCADE,

        CONSTRAINT uq_org_members_org_user
          UNIQUE (org_id, user_id)
      );
    `);

    // Frequently used when loading the authenticated user's organizations.
    await queryRunner.query(`
      CREATE INDEX idx_org_members_user_id
      ON org_members(user_id);
    `);

    // Frequently used for organization-scoped authorization checks.
    await queryRunner.query(`
      CREATE INDEX idx_org_members_org_id
      ON org_members(org_id);
    `);
  }

  async down(queryRunner) {
    await queryRunner.query(`
      DROP TABLE IF EXISTS org_members;
    `);

    await queryRunner.query(`
      DROP TABLE IF EXISTS organizations;
    `);

    await queryRunner.query(`
      DROP TABLE IF EXISTS users;
    `);

    await queryRunner.query(`
      DROP TYPE IF EXISTS task_priority;
    `);

    await queryRunner.query(`
      DROP TYPE IF EXISTS task_status;
    `);

    await queryRunner.query(`
      DROP EXTENSION IF EXISTS "pgcrypto";
    `);
  }
};
