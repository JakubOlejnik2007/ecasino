import { createRemoteJWKSet, jwtVerify } from "jose";
import { Request, Response, NextFunction } from "express";

const issuer = "https://id.jakubolejnik.pl/realms/jakubid";

const JWKS = createRemoteJWKSet(
    new URL(`${issuer}/protocol/openid-connect/certs`)
);

export async function authenticate(
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> {
    try {
        const authorization = req.headers.authorization;

        if (!authorization?.startsWith("Bearer ")) {
            res.status(401).json({ error: "Unauthorized" });
            return;
        }

        const token = authorization.slice(7);

        const { payload } = await jwtVerify(token, JWKS, {
            issuer,
            audience: "ecasino-api",
            algorithms: ["RS256"]
        });

        if (
            typeof payload.sub !== "string" ||
            typeof payload.preferred_username !== "string" ||
            typeof payload.email !== "string" ||
            typeof payload.email_verified !== "boolean" ||
            !payload.sub ||
            !payload.preferred_username ||
            !payload.email
        ) {
            res.status(401).json({ error: "Invalid token" });
            return;
        }

        req.user = {
            sub: payload.sub,
            username: payload.preferred_username,
            email: payload.email,
            emailVerified: payload.email_verified
        };

        next();
    } catch {
        res.status(401).json({ error: "Invalid token" });
    }
}