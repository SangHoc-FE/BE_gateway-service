module.exports = {
  serverPort: 3800,
  JWT_SECRET: "mkac@12345_api_gateway_service",
  jwt: {
    iss: "mkac it quynh nguyen",
    exp: 3,
  },

  mysql: {
    ip: "127.0.0.1",
    port: 3306,
    username: "root",
    password: "123456",
    database: "master_core",
  },
  oracle: {
    host: "192.184.1.112:1521/orcl",
    username: "mes_core_mkvc",
    password: "Mkac12345",
  },

  USER: "http://localhost:3802",
  DYNAMICS: "http://localhost:283",
  MES: "http://localhost:282",
  LINKSYSTEM: "http://localhost:285",
};
