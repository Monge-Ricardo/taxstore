const { Pool } = require('pg');
require('dotenv').config();

const connectionString = process.env.conectionString;

if (!connectionString) {
    throw new Error('La variable conectionString no se encuentra en el archivo .env');
}

const pool = new Pool({
    connectionString,
    ssl: {
        rejectUnauthorized: false
    }
});

module.exports = {
    query: (text, params) => pool.query(text, params)
};
