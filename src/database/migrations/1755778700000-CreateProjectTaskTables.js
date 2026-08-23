module.exports = class CreateProjectTaskTables1755778700000 {
  async up(queryRunner) {
    // Projects belong to an organization. RESTRICT prevents accidental
    // hard deletion of an organization that still owns project data.
    await queryRunner.query(`
      CREATE TABLE projects (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        org_id UUID NOT NULL,
        name VARCHAR(200) NOT NULL,
        description TEXT,
        deleted_at TIMESTAMPTZ,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

        CONSTRAINT fk_projects_org
          FOREIGN KEY (org_id)
          REFERENCES organizations(id)
          ON DELETE RESTRICT
      );
    `);

    // Most project queries are scoped by organization and exclude soft-deleted rows.
    await queryRunner.query(`
      CREATE INDEX idx_projects_org_active
      ON projects(org_id)
      WHERE deleted_at IS NULL;
    `);

    // Tasks belong to projects. RESTRICT prevents accidental hard deletion
    // of a project that still contains tasks.
    await queryRunner.query(`
      CREATE TABLE tasks (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        project_id UUID NOT NULL,
        title VARCHAR(255) NOT NULL,
        description TEXT,
        status task_status NOT NULL DEFAULT 'todo',
        priority task_priority NOT NULL DEFAULT 'medium',
        due_date TIMESTAMPTZ,
        deleted_at TIMESTAMPTZ,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

        CONSTRAINT fk_tasks_project
          FOREIGN KEY (project_id)
          REFERENCES projects(id)
          ON DELETE RESTRICT
      );
    `);

    // Frequently queried when listing tasks for a project.
    await queryRunner.query(`
      CREATE INDEX idx_tasks_project_active
      ON tasks(project_id)
      WHERE deleted_at IS NULL;
    `);

    // Supports common task filtering by status.
    await queryRunner.query(`
      CREATE INDEX idx_tasks_status
      ON tasks(status);
    `);

    // Supports common task filtering by priority.
    await queryRunner.query(`
      CREATE INDEX idx_tasks_priority
      ON tasks(priority);
    `);

    // Supports due-date range filtering.
    await queryRunner.query(`
      CREATE INDEX idx_tasks_due_date
      ON tasks(due_date)
      WHERE deleted_at IS NULL;
    `);

    // Full-text search bonus: generated search vector over title + description.
    await queryRunner.query(`
      ALTER TABLE tasks
      ADD COLUMN search_vector tsvector
      GENERATED ALWAYS AS (
        to_tsvector(
          'english',
          coalesce(title, '') || ' ' || coalesce(description, '')
        )
      ) STORED;
    `);

    // GIN is efficient for PostgreSQL full-text search.
    await queryRunner.query(`
      CREATE INDEX idx_tasks_search_vector
      ON tasks
      USING GIN(search_vector);
    `);

    // A task may have multiple assigned users.
    // CASCADE removes assignments if the task is permanently deleted.
    // RESTRICT prevents deleting a user while assignment history references them.
    await queryRunner.query(`
      CREATE TABLE task_assignments (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        task_id UUID NOT NULL,
        user_id UUID NOT NULL,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

        CONSTRAINT fk_task_assignments_task
          FOREIGN KEY (task_id)
          REFERENCES tasks(id)
          ON DELETE CASCADE,

        CONSTRAINT fk_task_assignments_user
          FOREIGN KEY (user_id)
          REFERENCES users(id)
          ON DELETE RESTRICT,

        CONSTRAINT uq_task_assignments_task_user
          UNIQUE (task_id, user_id)
      );
    `);

    // Frequently used for "tasks assigned to this user" queries.
    await queryRunner.query(`
      CREATE INDEX idx_task_assignments_user_id
      ON task_assignments(user_id);
    `);

    // Comments belong to a task and an author.
    // CASCADE removes comments with a permanently deleted task.
    // RESTRICT preserves author referential integrity.
    await queryRunner.query(`
      CREATE TABLE comments (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        task_id UUID NOT NULL,
        user_id UUID NOT NULL,
        content TEXT NOT NULL,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

        CONSTRAINT fk_comments_task
          FOREIGN KEY (task_id)
          REFERENCES tasks(id)
          ON DELETE CASCADE,

        CONSTRAINT fk_comments_user
          FOREIGN KEY (user_id)
          REFERENCES users(id)
          ON DELETE RESTRICT
      );
    `);

    // Frequently used when loading comments for a task in chronological order.
    await queryRunner.query(`
      CREATE INDEX idx_comments_task_created_at
      ON comments(task_id, created_at);
    `);
  }

  async down(queryRunner) {
    await queryRunner.query(`
      DROP TABLE IF EXISTS comments;
    `);

    await queryRunner.query(`
      DROP TABLE IF EXISTS task_assignments;
    `);

    await queryRunner.query(`
      DROP INDEX IF EXISTS idx_tasks_search_vector;
    `);

    await queryRunner.query(`
      DROP TABLE IF EXISTS tasks;
    `);

    await queryRunner.query(`
      DROP TABLE IF EXISTS projects;
    `);
  }
};