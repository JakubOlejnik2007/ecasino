declare global {
    namespace Express {
        interface Request {
            user?: {
                sub: string;
                username: string;
                email: string;
                emailVerified: boolean;
            };
        }
    }
}

export { };