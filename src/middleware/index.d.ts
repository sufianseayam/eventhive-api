import type { AuthenticatedUser } from "../modules/auth/auth.interface.js";

declare global {
    namespace Express {
        interface Request {
            user?: AuthenticatedUser;
        }
    }
}

export {};
