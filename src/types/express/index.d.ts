import type { AuthenticatedUser } from "../../modules/auth/user.interface";

declare global {
    namespace Express {
        interface Request {
            user?: AuthenticatedUser;
        }
    }
}

export {};
