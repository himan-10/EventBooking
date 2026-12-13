
require("dotenv").config();

const app = require("./app");
const connectDB = require("./config/db");

const PORT = process.env.PORT || 5000;

const startServer = async () => {
    try {
        const requiredEnvVars = ["JWT_SECRET", "MONGODB_URI"];
        const missingEnvVars = requiredEnvVars.filter(
            (name) => !process.env[name]
        );

        if (missingEnvVars.length > 0) {
            throw new Error(
                `Missing required environment variable${missingEnvVars.length > 1 ? "s" : ""}: ${missingEnvVars.join(", ")}`
            );
        }

        await connectDB();

        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });

    } catch (error) {
        console.error("Server startup failed:", error.message);
        process.exit(1);
    }
};

startServer();
