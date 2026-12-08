import app from "./app.js";
import { initDb } from "./config/db.js";
export { pool } from "./config/db.js";


export const startServer = async () => {
    await initDb();

    const server = app.listen(process.env.PORT || 8000, () => {
        console.log(`Server is listening on port ${process.env.PORT || 8000}`);
    });

 
};

startServer().catch((error) => {
    console.error("Failed to connect to the database:", error);
    process.exit(1);
});
