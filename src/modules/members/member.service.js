const AppDataSource = require("../../database/data-source");
const AppError = require("../../utils/AppError");

async function getMembers({ orgId }) {
  const members = await AppDataSource.query(
    `
    SELECT
      u.id,
      u.name,
      u.email,
      om.role,
      om.created_at AS joined_at
    FROM org_members om
    INNER JOIN users u
      ON u.id = om.user_id
    WHERE om.org_id = $1
    ORDER BY om.created_at ASC
    `,
    [orgId]
  );

  return members;
}

async function addMember({
  orgId,
  userId,
  role,
}) {
  // Check that the user exists.
  const users = await AppDataSource.query(
    `
    SELECT id
    FROM users
    WHERE id = $1
    `,
    [userId]
  );

  if (!users[0]) {
    throw new AppError(
      "User not found",
      404,
      "USER_NOT_FOUND"
    );
  }

  // Add the user to this organization.
  const members = await AppDataSource.query(
    `
    INSERT INTO org_members (org_id, user_id, role)
    VALUES ($1, $2, $3)
    ON CONFLICT (org_id, user_id) DO NOTHING
    RETURNING
      id,
      org_id,
      user_id,
      role,
      created_at
    `,
    [orgId, userId, role]
  );

  if (!members[0]) {
    throw new AppError(
      "User is already a member of this organization",
      409,
      "MEMBER_ALREADY_EXISTS"
    );
  }

  return members[0];
}

async function updateMemberRole({
  orgId,
  userId,
  role,
}) {
  const members = await AppDataSource.query(
    `
    UPDATE org_members
    SET role = $1
    WHERE org_id = $2
      AND user_id = $3
    RETURNING
      id,
      org_id,
      user_id,
      role,
      created_at
    `,
    [role, orgId, userId]
  );

  const member = members[0];

  if (!member) {
    throw new AppError(
      "Member not found",
      404,
      "MEMBER_NOT_FOUND"
    );
  }

  return member;
}

async function removeMember({
  orgId,
  userId,
}) {
  const result = await AppDataSource.query(
    `
    DELETE FROM org_members
    WHERE org_id = $1
      AND user_id = $2
    RETURNING
      id,
      org_id,
      user_id,
      role
    `,
    [orgId, userId]
  );

  // PostgreSQL DELETE through TypeORM returns [rows, affectedCount].
  const [deletedMembers, affectedRows] = result;

  if (affectedRows === 0) {
    throw new AppError(
      "Member not found",
      404,
      "MEMBER_NOT_FOUND"
    );
  }

  return deletedMembers[0];
}

module.exports = {
  getMembers,
    addMember,
  updateMemberRole,
  removeMember,
};