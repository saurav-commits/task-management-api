const { DataSource } = require("typeorm");
const env = require("../config/env");

const AppDataSource = new DataSource({
  type: "postgres",
  host: env.dbHost,
  port: env.dbPort,
  username: env.dbUsername,
  password: env.dbPassword,
  database: env.dbName,

  synchronize: false,

  logging: env.nodeEnv === "development",

  entities: [],

  migrations: [__dirname + "/migrations/*.{js,ts}"],

  migrationsTableName: "migrations",
});

module.exports = AppDataSource;