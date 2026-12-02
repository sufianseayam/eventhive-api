import app from "./app";
import { Pool } from "pg";
import config from "./config/env";
import { initDb } from "./config/db";



export const pool = new Pool({
    connectionString: config.connection_string,
});


export const startServer = async () => {
    await initDb();

    const server = app.listen(config.port, () => {
        console.log(`Server is listening on port ${config.port}`);
    });

 
};

startServer().catch((error) => {
    console.error("Failed to connect to the database:", error);
    process.exit(1);
});
