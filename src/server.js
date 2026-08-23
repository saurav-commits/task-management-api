const app = require("./app");
const env = require("./config/env");
const AppDataSource = require("./database/data-source");

async function startServer() {
  try {
    console.log({
  host: env.dbHost,
  port: env.dbPort,
  username: env.dbUsername,
  password: env.dbPassword,
  database: env.dbName,
});
    await AppDataSource.initialize();
    console.log("Database connected");

    app.listen(env.port, () => {
      console.log(`Server running on port ${env.port}`);
    });
  } catch (error) {
    console.error("Failed to start server:", error);
    process.exit(1);
  }
}

startServer();