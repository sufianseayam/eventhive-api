import dotenv from "dotenv"
import path from "path"
import type { SignOptions } from "jsonwebtoken"
dotenv.config({
    path:path.join(process.cwd(),'src','.env')
})

const requiredEnv = (name: string): string => {
    const value = process.env[name]
    if (!value) {
        throw new Error(`${name} is required`)
    }
    return value
}

const jwtExpire = process.env.JWT_EXPIRES_IN
if (!jwtExpire) {
    throw new Error("JWT_EXPIRES_IN is required")
}

const config={
   port:process.env.PORT || "8000",
   connection_string:requiredEnv("DATABASE_URL"),
   jwt_secret:requiredEnv("JWT_SECRET"),
   jwt_expire:jwtExpire as NonNullable<SignOptions["expiresIn"]>
}

export default config;
