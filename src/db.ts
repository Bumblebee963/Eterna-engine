import { Pool } from 'pg';


export const pgPool = new Pool({
    connectionString: 'postgresql://postgres:password123@localhost:5433/postgres'
});


export async function initDB() {
    const client = await pgPool.connect();
    try {
        
        await client.query(`
            CREATE TABLE IF NOT EXISTS orders (
                id TEXT PRIMARY KEY,
                status TEXT NOT NULL,
                input_token TEXT NOT NULL,
                output_token TEXT NOT NULL,
                amount NUMERIC NOT NULL,
                tx_hash TEXT,
                created_at TIMESTAMP DEFAULT NOW()
            );
        `);
        console.log('✅ Database table "orders" is ready.');
    } finally {
        client.release();
    }
}