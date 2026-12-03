export type UserRole = "attendee" | "organizer";

export interface AuthenticatedUser {
    id: number;
    role: UserRole;
}

export interface SignupPayload {
    name: string;
    email: string;
    password: string;
    role: UserRole;
}

export interface LoginPayload {
    email: string;
    password: string;
}