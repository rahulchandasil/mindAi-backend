const app = require("./src/app.js");
const config = require("./src/config/config.js");
const connectDB = require("./src/config/db.js");

const PORT = config.port;
let server;

const startServer = async () => {
  try {
    await connectDB();

    server = app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT} (${config.NODE_ENV})`);
    });
  } catch (error) {
    console.error("Failed to start server:", error.message || error);
    process.exit(1);
  }
};

const shutdown = async (signal) => {
  console.log(`${signal} received. Shutting down gracefully...`);

  const closeServer = () =>
    new Promise((resolve) => {
      if (!server) return resolve();
      server.close(() => resolve());
    });

  try {
    await closeServer();
    await connectDB.disconnectDB();
    process.exit(0);
  } catch (error) {
    console.error("Error during shutdown:", error.message || error);
    process.exit(1);
  }
};

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));

startServer();
