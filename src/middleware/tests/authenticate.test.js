const jwt = require("jsonwebtoken");

const authenticate = require("../authenticate");
const env = require("../../config/env");

jest.mock("jsonwebtoken");

describe("authenticate middleware", () => {
  let req;
  let res;
  let next;

  beforeEach(() => {
    req = {
      headers: {},
    };

    res = {};

    next = jest.fn();

    jest.clearAllMocks();
  });

  test("should return authentication required when Authorization header is missing", () => {
    authenticate(req, res, next);

    expect(next).toHaveBeenCalledTimes(1);

    const error = next.mock.calls[0][0];

    expect(error.statusCode).toBe(401);
    expect(error.code).toBe("AUTHENTICATION_REQUIRED");
  });

  test("should attach auth data for a valid token", () => {
    req.headers.authorization = "Bearer valid-token";

    jwt.verify.mockReturnValue({
      userId: "user-123",
      orgId: "org-123",
      role: "org_admin",
    });

    authenticate(req, res, next);

    expect(jwt.verify).toHaveBeenCalledWith(
      "valid-token",
      env.jwtAccessSecret
    );

    expect(req.auth).toEqual({
      userId: "user-123",
      orgId: "org-123",
      role: "org_admin",
    });

    expect(req.user).toEqual({
      id: "user-123",
    });

    expect(next).toHaveBeenCalledWith();
  });

  test("should return invalid access token error for an expired token", () => {
    req.headers.authorization = "Bearer expired-token";

    const tokenError = new Error("jwt expired");
    tokenError.name = "TokenExpiredError";

    jwt.verify.mockImplementation(() => {
      throw tokenError;
    });

    authenticate(req, res, next);

    const error = next.mock.calls[0][0];

    expect(error.statusCode).toBe(401);
    expect(error.code).toBe("INVALID_ACCESS_TOKEN");
  });
});