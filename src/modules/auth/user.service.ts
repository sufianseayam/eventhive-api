import { pool } from "../../server";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
const createUserIntoDb=async(payLoad:any)=>{
    const {name,email,password,role}=payLoad
    const hashPassword = await bcrypt.hash(password, 10);

    const result=await pool.query(`
       INSERT INTO users (name,email,password,role) VALUES
  ($1,$2,$3,$4) RETURNING *  
        `,[name,email,hashPassword,role])
       delete result.rows[0].password;
       return result

}
const loginIntoDb=async(payLoad:{email:string,password:string})=>{
      const { email, password } = payLoad;

  const user = await pool.query(
    `
    SELECT * FROM users WHERE email=$1    
        `,
    [email],
  );
    if (user.rowCount === 0) {
    throw new Error("Invalid credentials!!");
  }

    const matchPassword = await bcrypt.compare(password, user.rows[0].password);

      if (!matchPassword) {
    throw new Error("Invalid credentials!!");
  }
  const jwtPayload = {
    id: user.rows[0].id,
    email: user.rows[0].email,
    name: user.rows[0].role,
  };
    const token = jwt.sign(jwtPayload, "erkhgfaskergfgileau", {
    expiresIn: "1d",
  });
delete user.rows[0].password;
  return { token, user: user.rows[0] };

}



export const authService={
    createUserIntoDb,
    loginIntoDb
}