import app from "./app";
import {Pool } from "pg"

const PORT=process.env.PORT || 8000

const startServer=()=>{

    try {
        app.listen(PORT,()=>{
    console.log(`server is listening on port : ${PORT}`);
    const pool=new Pool({
        connectionString:"postgresql://neondb_owner:npg_OWe3sf1HCGdr@ep-misty-boat-bivrfpxd.c-5.ap-southeast-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require"
    })
    console.log(pool);
})
    } catch (error) {
        console.log("failed to connect server ",error);
    }

}

startServer();