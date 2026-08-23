const AppDataSource = require("../data-source");

async function seed() {
  await AppDataSource.initialize();

  const queryRunner = AppDataSource.createQueryRunner();
  await queryRunner.connect();
  await queryRunner.startTransaction();

  try {
    // Prevent duplicate seed data when the script is run multiple times.
    const existingUsers = await queryRunner.query(
      `SELECT COUNT(*)::int AS count FROM users`
    );

    if (existingUsers[0].count > 0) {
      console.log("Database already contains seed data. Skipping.");
      await queryRunner.rollbackTransaction();
      return;
    }

    // -------------------------
    // Users
    // -------------------------
    const users = await queryRunner.query(`
      INSERT INTO users (name, email, password_hash)
      VALUES
        ('Alice Admin', 'alice@acme.com', '$2b$12$zFIKDEM.pjq5TEm5TjI1l.j4.yKizy5BxIiA6thNtmgV0JefKb48S'),
        ('Bob Member', 'bob@acme.com', '$2b$12$zFIKDEM.pjq5TEm5TjI1l.j4.yKizy5BxIiA6thNtmgV0JefKb48S'),
        ('Charlie Member', 'charlie@acme.com', '$2b$12$zFIKDEM.pjq5TEm5TjI1l.j4.yKizy5BxIiA6thNtmgV0JefKb48S'),
        ('Diana Admin', 'diana@globex.com', '$2b$12$zFIKDEM.pjq5TEm5TjI1l.j4.yKizy5BxIiA6thNtmgV0JefKb48S'),
        ('Evan Member', 'evan@globex.com', '$2b$12$zFIKDEM.pjq5TEm5TjI1l.j4.yKizy5BxIiA6thNtmgV0JefKb48S')
      RETURNING id, email;
    `);

    const userMap = Object.fromEntries(
      users.map((user) => [user.email, user.id])
    );

    // -------------------------
    // Organizations
    // -------------------------
    const organizations = await queryRunner.query(`
      INSERT INTO organizations (name)
      VALUES
        ('Acme Corporation'),
        ('Globex Corporation')
      RETURNING id, name;
    `);

    const orgMap = Object.fromEntries(
      organizations.map((org) => [org.name, org.id])
    );

    // -------------------------
    // Organization members
    // -------------------------
    await queryRunner.query(
      `
      INSERT INTO org_members (org_id, user_id, role)
      VALUES
        ($1, $2, 'org_admin'),
        ($1, $3, 'member'),
        ($1, $4, 'member'),
        ($5, $6, 'org_admin'),
        ($5, $7, 'member')
      `,
      [
        orgMap["Acme Corporation"],
        userMap["alice@acme.com"],
        userMap["bob@acme.com"],
        userMap["charlie@acme.com"],
        orgMap["Globex Corporation"],
        userMap["diana@globex.com"],
        userMap["evan@globex.com"],
      ]
    );

    // -------------------------
    // Projects
    // -------------------------
    const projects = await queryRunner.query(
      `
      INSERT INTO projects (org_id, name, description)
      VALUES
        ($1, 'Website Redesign', 'Redesign the public company website'),
        ($1, 'Mobile Application', 'Build the customer mobile application'),
        ($2, 'Internal Dashboard', 'Build analytics dashboard for internal teams')
      RETURNING id, name;
      `,
      [
        orgMap["Acme Corporation"],
        orgMap["Globex Corporation"],
      ]
    );

    const projectMap = Object.fromEntries(
      projects.map((project) => [project.name, project.id])
    );

    // -------------------------
    // Tasks: 12 tasks
    // -------------------------
    const tasks = await queryRunner.query(
      `
      INSERT INTO tasks (
        project_id,
        title,
        description,
        status,
        priority,
        due_date
      )
      VALUES
        ($1, 'Create homepage design', 'Design responsive homepage', 'todo', 'high', NOW() + INTERVAL '7 days'),
        ($1, 'Implement navigation', 'Create responsive navigation menu', 'in_progress', 'medium', NOW() + INTERVAL '5 days'),
        ($1, 'SEO optimization', 'Add metadata and improve search visibility', 'review', 'high', NOW() + INTERVAL '10 days'),
        ($1, 'Accessibility audit', 'Check WCAG accessibility issues', 'done', 'medium', NOW() + INTERVAL '3 days'),

        ($2, 'Set up authentication', 'Implement secure login flow', 'in_progress', 'urgent', NOW() + INTERVAL '2 days'),
        ($2, 'Build profile screen', 'Create user profile interface', 'todo', 'low', NOW() + INTERVAL '8 days'),
        ($2, 'Push notifications', 'Implement notification system', 'todo', 'high', NOW() + INTERVAL '12 days'),
        ($2, 'Offline support', 'Add basic offline functionality', 'review', 'medium', NOW() + INTERVAL '15 days'),

        ($3, 'Dashboard layout', 'Create dashboard layout', 'done', 'medium', NOW() + INTERVAL '4 days'),
        ($3, 'Revenue chart', 'Implement monthly revenue chart', 'in_progress', 'high', NOW() + INTERVAL '6 days'),
        ($3, 'Export reports', 'Allow CSV report exports', 'todo', 'urgent', NOW() + INTERVAL '9 days'),
        ($3, 'Role permissions UI', 'Create permissions management screen', 'review', 'low', NOW() + INTERVAL '11 days')
      RETURNING id, title;
      `,
      [
        projectMap["Website Redesign"],
        projectMap["Mobile Application"],
        projectMap["Internal Dashboard"],
      ]
    );

    const taskMap = Object.fromEntries(
      tasks.map((task) => [task.title, task.id])
    );

    // -------------------------
    // Task assignments
    // -------------------------
    await queryRunner.query(
      `
      INSERT INTO task_assignments (task_id, user_id)
      VALUES
        ($1, $2),
        ($3, $4),
        ($5, $6),
        ($7, $8),
        ($9, $10)
      `,
      [
        taskMap["Create homepage design"],
        userMap["alice@acme.com"],
        taskMap["Implement navigation"],
        userMap["bob@acme.com"],
        taskMap["Set up authentication"],
        userMap["charlie@acme.com"],
        taskMap["Dashboard layout"],
        userMap["diana@globex.com"],
        taskMap["Revenue chart"],
        userMap["evan@globex.com"],
      ]
    );

    // -------------------------
    // Comments
    // -------------------------
    await queryRunner.query(
      `
      INSERT INTO comments (task_id, user_id, content)
      VALUES
        ($1, $2, 'Initial design work has started.'),
        ($3, $4, 'Please review the navigation on mobile.'),
        ($5, $6, 'Authentication flow needs security review.'),
        ($7, $8, 'Dashboard layout is ready for feedback.')
      `,
      [
        taskMap["Create homepage design"],
        userMap["alice@acme.com"],
        taskMap["Implement navigation"],
        userMap["bob@acme.com"],
        taskMap["Set up authentication"],
        userMap["charlie@acme.com"],
        taskMap["Dashboard layout"],
        userMap["diana@globex.com"],
      ]
    );

    await queryRunner.commitTransaction();
    console.log("Seed data inserted successfully.");
  } catch (error) {
    await queryRunner.rollbackTransaction();
    console.error("Seed failed:", error);
  } finally {
    await queryRunner.release();

    if (AppDataSource.isInitialized) {
      await AppDataSource.destroy();
    }
  }
}

seed();