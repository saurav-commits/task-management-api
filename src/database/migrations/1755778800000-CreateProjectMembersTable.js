module.exports = class CreateProjectMembersTable1755778800000 {
  async up(queryRunner) {
    await queryRunner.query(`
      CREATE TABLE project_members (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        project_id UUID NOT NULL,
        user_id UUID NOT NULL,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

        CONSTRAINT fk_project_members_project
          FOREIGN KEY (project_id)
          REFERENCES projects(id)
          ON DELETE CASCADE,

        CONSTRAINT fk_project_members_user
          FOREIGN KEY (user_id)
          REFERENCES users(id)
          ON DELETE CASCADE,

        CONSTRAINT uq_project_members_project_user
          UNIQUE (project_id, user_id)
      );
    `);

    await queryRunner.query(`
      CREATE INDEX idx_project_members_user_id ON project_members(user_id);
    `);
  }

  async down(queryRunner) {
    await queryRunner.query(`
      DROP TABLE IF EXISTS project_members;
    `);
  }
};