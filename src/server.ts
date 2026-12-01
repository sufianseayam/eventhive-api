import app from "./app";
import { Pool } from "pg";
import config from "./config/env";
import { initDb } from "./config/db";

const PORT = Number(config.port) || 8000;

export const pool = new Pool({
    connectionString: config.connection_string,
});




export default initDb;





export const startServer = async () => {
    await initDb();

    const server = app.listen(PORT, () => {
        console.log(`Server is listening on port ${PORT}`);
    });

    server.on("error", (error) => {
        console.error("Server failed to start:", error);
    });
};

startServer().catch((error) => {
    console.error("Failed to connect to the database:", error);
    process.exit(1);
});
