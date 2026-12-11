const { Buffer } = require("node:buffer");
const crypto = require("node:crypto");
const {
  createApp,
  errorHandler,
  notFoundHandler
} = require("@app/common");
const bcrypt = require("bcryptjs");

function passwordMatches(password, storedPassword) {
  if (storedPassword.startsWith("$2")) {
    return bcrypt.compareSync(password, storedPassword);
  }

  const provided = Buffer.from(password);
  const stored = Buffer.from(storedPassword);

  return provided.length === stored.length &&
    require("node:crypto").timingSafeEqual(provided, stored);
}

function parseAuthenticationHeader(req) {
  const value = req.get("authentication");

  if (!value || !value.includes("|")) {
    return null;
  }

  const separatorIndex = value.indexOf("|");
  const signonName = value.slice(0, separatorIndex).trim();
  const password = value.slice(separatorIndex + 1);

  if (!signonName || !password) {
    return null;
  }

  return { signonName, password };
}

function readBearerToken(req) {
  const value = req.get("authorization");

  if (!value?.startsWith("Bearer ")) {
    return null;
  }

  return value.slice(7).trim() || null;
}

function createAuthApp(authUserRepository, sessionRepository) {
  const app = createApp();

  app.get("/health", (_req, res) => {
    res.json({ status: "ok", service: "auth" });
  });

  app.post("/auth/users", async (req, res, next) => {
    const { signonName, fullName, password } = req.body;

    if (
      typeof signonName !== "string" ||
      signonName.trim().length === 0 ||
      signonName.length > 50 ||
      typeof fullName !== "string" ||
      fullName.trim().length === 0 ||
      fullName.length > 50 ||
      typeof password !== "string" ||
      password.length < 8
    ) {
      return res.status(400).json({
        error: "signonName and fullName are required; password must be at least 8 characters"
      });
    }

    try {
      const user = await authUserRepository.create({
        idUser: crypto.randomBytes(16).toString("hex"),
        signonName: signonName.trim(),
        fullName: fullName.trim(),
        passwordHash: bcrypt.hashSync(password, 12)
      });

      return res.status(201).json({
        idUser: user.id_user,
        signonName: user.signon_name,
        fullName: user.full_name
      });
    } catch (error) {
      error.status = error.code === "23505" ? 409 : error.status;
      return next(error);
    }
  });

  app.post("/auth/login", async (req, res, next) => {
    const credentials = parseAuthenticationHeader(req);

    if (!credentials) {
      return res.status(400).json({
        error: "authentication header must use signon_name|user_password"
      });
    }

    try {
      const user = await authUserRepository.findBySignonName(
        credentials.signonName
      );

      if (!user || !passwordMatches(credentials.password, user.user_password)) {
        return res.status(401).json({ error: "Invalid credentials" });
      }

      if (!user.user_password.startsWith("$2")) {
        const passwordHash = bcrypt.hashSync(credentials.password, 12);
        await authUserRepository.updatePasswordHash(
          user.id_user,
          passwordHash
        );
      }

      const session = await sessionRepository.create(user.id_user);

      return res.json({
        accessToken: session.accessToken,
        tokenType: "Bearer",
        expiresAt: session.expiresAt,
        user: {
          idUser: user.id_user,
          signonName: user.signon_name,
          fullName: user.full_name
        }
      });
    } catch (error) {
      return next(error);
    }
  });

  app.get("/auth/session", async (req, res, next) => {
    const token = readBearerToken(req);

    if (!token) {
      return res.status(401).json({ error: "Bearer token is required" });
    }

    try {
      const session = await sessionRepository.findActiveByToken(token);

      if (!session) {
        return res.status(401).json({ error: "Session is invalid or expired" });
      }

      return res.json({
        idUser: session.id_user,
        signonName: session.signon_name,
        fullName: session.full_name,
        expiresAt: session.expires_at
      });
    } catch (error) {
      return next(error);
    }
  });

  app.post("/auth/logout", async (req, res, next) => {
    const token = readBearerToken(req);

    if (!token) {
      return res.status(401).json({ error: "Bearer token is required" });
    }

    try {
      await sessionRepository.deactivateByToken(token);
      return res.status(204).send();
    } catch (error) {
      return next(error);
    }
  });

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

module.exports = createAuthApp;
