const bcrypt = require("bcrypt");
const AppDataSource = require("../../database/data-source");
const AppError = require("../../utils/AppError");
const {
  generateAccessToken,
  generateRefreshToken,
  hashToken,
} = require("../../utils/jwt");

const BCRYPT_ROUNDS = 12;

async function registerUser({ name, email, password, organizationName }) {
  const queryRunner = AppDataSource.createQueryRunner();

  await queryRunner.connect();
  await queryRunner.startTransaction();

  try {
    // Check before inserting so we can return a clean application error.
    const existingUser = await queryRunner.query(
      `SELECT id FROM users WHERE email = $1`,
      [email]
    );

    if (existingUser.length > 0) {
      throw new AppError(
        "Email already registered",
        409,
        "EMAIL_ALREADY_EXISTS"
      );
    }

    // Assignment requires bcrypt with cost factor >= 12.
    const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);

    const users = await queryRunner.query(
      `
      INSERT INTO users (name, email, password_hash)
      VALUES ($1, $2, $3)
      RETURNING id, name, email, created_at
      `,
      [name, email, passwordHash]
    );

    const user = users[0];

    const organizations = await queryRunner.query(
      `
      INSERT INTO organizations (name)
      VALUES ($1)
      RETURNING id, name, created_at
      `,
      [organizationName]
    );

    const organization = organizations[0];

    await queryRunner.query(
      `
      INSERT INTO org_members (org_id, user_id, role)
      VALUES ($1, $2, 'org_admin')
      `,
      [organization.id, user.id]
    );

    await queryRunner.commitTransaction();

    return {
      user,
      organization,
      role: "org_admin",
    };
  } catch (error) {
    await queryRunner.rollbackTransaction();
    throw error;
  } finally {
    await queryRunner.release();
  }
}

async function loginUser({ email, password }) {
  // Get user without exposing password_hash outside the service.
  const users = await AppDataSource.query(
    `
    SELECT id, name, email, password_hash
    FROM users
    WHERE email = $1
    `,
    [email]
  );

  const user = users[0];

  // Use the same error for unknown email and wrong password.
  // This prevents leaking whether an email is registered.
  if (!user) {
    throw new AppError(
      "Invalid email or password",
      401,
      "INVALID_CREDENTIALS"
    );
  }

  const isPasswordValid = await bcrypt.compare(
    password,
    user.password_hash
  );

  if (!isPasswordValid) {
    throw new AppError(
      "Invalid email or password",
      401,
      "INVALID_CREDENTIALS"
    );
  }

  // Organization context is determined server-side from membership.
  const memberships = await AppDataSource.query(
    `
    SELECT
      om.org_id,
      om.role,
      o.name AS organization_name
    FROM org_members om
    INNER JOIN organizations o ON o.id = om.org_id
    WHERE om.user_id = $1
    ORDER BY om.created_at ASC
    LIMIT 1
    `,
    [user.id]
  );

  const membership = memberships[0];

  if (!membership) {
    throw new AppError(
      "User does not belong to an organization",
      403,
      "ORGANIZATION_ACCESS_DENIED"
    );
  }

  const accessToken = generateAccessToken({
    userId: user.id,
    orgId: membership.org_id,
    role: membership.role,
  });

  const refreshToken = generateRefreshToken();
  const tokenHash = hashToken(refreshToken);

  // Refresh token is valid for 7 days.
  await AppDataSource.query(
    `
    INSERT INTO refresh_tokens (user_id, token_hash, expires_at)
    VALUES ($1, $2, NOW() + INTERVAL '7 days')
    `,
    [user.id, tokenHash]
  );

  return {
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
    },
    organization: {
      id: membership.org_id,
      name: membership.organization_name,
      role: membership.role,
    },
    accessToken,
    refreshToken,
  };
}

async function refreshAccessToken({ refreshToken }) {
  const tokenHash = hashToken(refreshToken);

  // Find a valid, non-revoked and non-expired refresh token.
  const tokens = await AppDataSource.query(
    `
    SELECT
      rt.id,
      rt.user_id,
      u.id AS user_id,
      u.name,
      u.email
    FROM refresh_tokens rt
    INNER JOIN users u ON u.id = rt.user_id
    WHERE rt.token_hash = $1
      AND rt.revoked_at IS NULL
      AND rt.expires_at > NOW()
    `,
    [tokenHash]
  );

  const tokenRecord = tokens[0];

  if (!tokenRecord) {
    throw new AppError(
      "Invalid or expired refresh token",
      401,
      "INVALID_REFRESH_TOKEN"
    );
  }

  // Organization context comes from the database, never from the client.
  const memberships = await AppDataSource.query(
    `
    SELECT
      om.org_id,
      om.role,
      o.name AS organization_name
    FROM org_members om
    INNER JOIN organizations o ON o.id = om.org_id
    WHERE om.user_id = $1
    ORDER BY om.created_at ASC
    LIMIT 1
    `,
    [tokenRecord.user_id]
  );

  const membership = memberships[0];

  if (!membership) {
    throw new AppError(
      "Organization access denied",
      403,
      "ORGANIZATION_ACCESS_DENIED"
    );
  }

  const accessToken = generateAccessToken({
    userId: tokenRecord.user_id,
    orgId: membership.org_id,
    role: membership.role,
  });

  return {
    accessToken,
  };
}

async function logoutUser({ refreshToken }) {
  const tokenHash = hashToken(refreshToken);

  const result = await AppDataSource.query(
    `
    UPDATE refresh_tokens
    SET revoked_at = NOW()
    WHERE token_hash = $1
      AND revoked_at IS NULL
    RETURNING id
    `,
    [tokenHash]
  );

  // We return success even if the token was already revoked or not found.
  // This keeps logout idempotent and avoids leaking token information.
  return {
    success: true,
  };
}

module.exports = {
  registerUser,
  loginUser,
  refreshAccessToken,
  logoutUser,
};