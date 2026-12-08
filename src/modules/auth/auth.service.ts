import { pool } from "../../config/db.js";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import config from "../../config/env.js";
import type { LoginPayload, SignupPayload, UserRole } from "./auth.interface.js";

export class InvalidCredentialsError extends Error {
    constructor() {
        super("Invalid credentials");
        this.name = "InvalidCredentialsError";
    }
}

const createUserIntoDb=async(payLoad: SignupPayload)=>{
    const {name,email,password,role}=payLoad
    const hashPassword = await bcrypt.hash(password, 10);

    const result=await pool.query(`
       INSERT INTO users (name,email,password,role) VALUES
  ($1,$2,$3,$4) RETURNING *  
        `,[name,email,hashPassword,role])
       delete result.rows[0].password;
       return result

}
const loginIntoDb=async(payLoad: LoginPayload)=>{
      const { email, password } = payLoad;

  const user = await pool.query(
    `
    SELECT id, name, email, password, role FROM users WHERE email=$1
        `,
    [email],
  );
    if (user.rowCount === 0) {
    throw new InvalidCredentialsError();
  }

    const matchPassword = await bcrypt.compare(password, user.rows[0].password);

      if (!matchPassword) {
    throw new InvalidCredentialsError();
  }
  const jwtPayload = {
    id: user.rows[0].id,
    role: user.rows[0].role as UserRole,
  };
    const token = jwt.sign(jwtPayload, config.jwt_secret, {
    expiresIn: config.jwt_expire,
  });
delete user.rows[0].password;
  return { token, user: user.rows[0] };

}

const getAllUsers = async () => {
    const result = await pool.query(`
        SELECT id, name, email, role, created_at, updated_at
        FROM users
        ORDER BY id
    `);
    return result.rows;
};


export const authService={
    createUserIntoDb,
    loginIntoDb,
    getAllUsers
}