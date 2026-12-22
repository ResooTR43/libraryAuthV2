const mysql = require('mysql2');
require("dotenv").config();

const db = mysql.createConnection({
  host: process.env.DB_HOST,
  user: process.env.DB_USERNAME,
  password: process.env.DB_PASSWORD,
  port: process.env.DB_PORT,
  database: process.env.DB_DATABASE
});

db.connect((err) => {
  if (err) {
    console.log("DB BAGLANTI HATASI:", err);
  } else {
    console.log("MySQL basariyla baglandi (ESKI DUZEN)");
  }
});

module.exports = db;