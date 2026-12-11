function createAuthenticationMiddleware(sessionRepository) {
  return async (req, res, next) => {
    const value = req.get("authorization");

    if (!value?.startsWith("Bearer ")) {
      return res.status(401).json({ error: "Bearer token is required" });
    }

    const token = value.slice(7).trim();

    if (!token) {
      return res.status(401).json({ error: "Bearer token is required" });
    }

    try {
      const session = await sessionRepository.findActiveByToken(token);

      if (!session) {
        return res.status(401).json({
          error: "Session is invalid or expired"
        });
      }

      res.locals.authSession = session;
      return next();
    } catch (error) {
      return next(error);
    }
  };
}

module.exports = createAuthenticationMiddleware;
