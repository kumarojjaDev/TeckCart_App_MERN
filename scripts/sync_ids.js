
import pg from 'pg';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs/promises';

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

// Absolute path to products.json (Updated to d:/Python/recommendation-agent/data/products.json)
const PRODUCTS_JSON_PATH = 'd:/Python/recommendation-agent/data/products.json';

async function syncIds() {
    try {
        console.log('Connecting to DB...');
        const client = await pool.connect();

        console.log('Fetching products from DB...');
        const res = await client.query('SELECT id, name FROM "Products"');
        const dbProducts = res.rows;
        console.log(`Fetched ${dbProducts.length} products from DB.`);

        // Create a lookup map: lowercase name -> id
        const nameToId = {};
        dbProducts.forEach(p => {
            if (p.name) {
                nameToId[p.name.trim().toLowerCase()] = p.id;
            }
        });

        console.log(`Reading JSON from ${PRODUCTS_JSON_PATH}...`);
        const fileContent = await fs.readFile(PRODUCTS_JSON_PATH, 'utf-8');
        const jsonProducts = JSON.parse(fileContent);

        let updateCount = 0;
        let mismatchCount = 0;

        const updatedProducts = jsonProducts.map(p => {
            const nameKey = p.name ? p.name.trim().toLowerCase() : '';
            if (nameToId[nameKey]) {
                const dbId = nameToId[nameKey];
                if (String(p.id) !== String(dbId)) {
                    // console.log(`Updating "${p.name}": ID ${p.id} -> ${dbId}`);
                    p.id = dbId;
                    updateCount++;
                }
            } else {
                // console.warn(`Warning: Product in JSON not found in DB: "${p.name}"`);
                mismatchCount++;
            }
            return p;
        });

        console.log(`Updated ${updateCount} IDs in JSON.`);
        console.log(`${mismatchCount} products in JSON did not match DB names.`);

        if (updateCount > 0) {
            console.log('Writing updated JSON back to file...');
            await fs.writeFile(PRODUCTS_JSON_PATH, JSON.stringify(updatedProducts, null, 2), 'utf-8');
            console.log('Sync complete!');
        } else {
            console.log('No updates needed. IDs are already synced.');
        }

        client.release();
    } catch (err) {
        console.error('Error:', err);
    } finally {
        await pool.end();
    }
}

syncIds();
