import dotenv from "dotenv"
import path from "path"
dotenv.config({
    path:path.join(process.cwd(),'src','.env')
})

const config={
   port:process.env.PORT || "8000",
   connection_string:process.env.DATABASE_URL
}

export default config;
