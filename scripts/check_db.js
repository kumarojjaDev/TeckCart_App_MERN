
import pg from 'pg';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, '../.env') });

const { Pool } = pg;

const pool = new Pool({
    user: process.env.DB_USER,
    host: process.env.DB_HOST,
    database: process.env.DB_NAME,
    password: process.env.DB_PASS,
    port: process.env.DB_PORT,
});

async function checkDB() {
    try {
        const client = await pool.connect();

        const table1 = 'products';
        const table2 = 'Products';

        console.log(`Checking table '${table1}'...`);
        const res1 = await client.query(`SELECT count(*) FROM "${table1}"`);
        console.log(`Row count in '${table1}':`, res1.rows[0].count);

        console.log(`Checking table '${table2}'...`);
        const res2 = await client.query(`SELECT count(*) FROM "${table2}"`);
        console.log(`Row count in '${table2}':`, res2.rows[0].count);

        if (parseInt(res2.rows[0].count) > 0) {
            console.log(`\n!!! DATA FOUND IN '${table2}' !!!`);
            console.log(`You should update Product.js to use tableName: '${table2}'`);
            const rowsRes = await client.query(`SELECT * FROM "${table2}" LIMIT 3`);
            console.log('Sample rows from Products:', rowsRes.rows);
        }

        client.release();
    } catch (err) {
        console.error('Error:', err);
    } finally {
        await pool.end();
    }
}

checkDB();
