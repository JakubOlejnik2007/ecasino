import { createRemoteJWKSet, jwtVerify } from "jose";
import { Request, Response, NextFunction } from "express";

const issuer = "https://id.jakubolejnik.pl/realms/jakubid";

const JWKS = createRemoteJWKSet(
    new URL(`${issuer}/protocol/openid-connect/certs`)
);

export interface AuthenticatedRequest extends Request {
    user?: {
        sub: string;
        username?: string;
        email?: string;
    };
}

export async function authenticate(
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
) {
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

        if (typeof payload.sub !== "string") {
            res.status(401).json({ error: "Invalid token" });
            return;
        }

        req.user = {
            sub: payload.sub,
            username: payload.preferred_username as string | undefined,
            email: payload.email as string | undefined
        };

        next();
    } catch {
        res.status(401).json({ error: "Invalid token" });
    }
}