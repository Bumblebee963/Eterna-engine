import { Worker } from 'bullmq';
import { createClient } from 'redis';
import { pgPool } from './db';
import { getRaydiumPrice, getMeteoraPrice } from './dex'; // <--- NEW IMPORT

const redisPublisher = createClient({ url: 'redis://localhost:6379' });
redisPublisher.connect();

async function notifyUser(orderId: string, status: string, data: any = {}) {
    const message = JSON.stringify({ status, ...data });
    await redisPublisher.publish(`updates:${orderId}`, message);
    console.log(`[Order ${orderId}] ➡️  Status: ${status}`, data);
}

const worker = new Worker('order-queue', async (job) => {
    const { orderId, inputToken, outputToken, amount } = job.data;

    try {
        console.log(`\n🚧 Processing Order: ${orderId}`);
        
        // Step A: Pending
        await notifyUser(orderId, 'pending');
        await new Promise(resolve => setTimeout(resolve, 500));

        // Step B: REAL Routing (Fetching data)
        await notifyUser(orderId, 'routing', { message: 'Fetching real-time quotes...' });
        
        // --- REAL CALLS START HERE ---
        // We run both requests in parallel to be faster
        const [raydiumPrice, meteoraPrice] = await Promise.all([
            getRaydiumPrice(),
            getMeteoraPrice()
        ]);
        // --- REAL CALLS END HERE ---

        // Determine the winner
        // (If I sell SOL, I want the Higher Price)
        const bestDex = raydiumPrice > meteoraPrice ? 'Raydium' : 'Meteora';
        const bestPrice = raydiumPrice > meteoraPrice ? raydiumPrice : meteoraPrice;

        await notifyUser(orderId, 'routing', { 
            bestDex, 
            prices: { 
                Raydium: raydiumPrice.toFixed(2), 
                Meteora: meteoraPrice.toFixed(2) 
            } 
        });
        
        await new Promise(resolve => setTimeout(resolve, 1500)); // Let the user read the price

        // Step C: Execution
        await notifyUser(orderId, 'executing', { message: `Routing trade to ${bestDex}...` });
        await new Promise(resolve => setTimeout(resolve, 2000));

        // Step D: Confirmed
        const txHash = "5s7...RealSolanaTxHash"; 
        const finalAmount = amount * bestPrice; // Real math

        await notifyUser(orderId, 'confirmed', { txHash, finalAmount: finalAmount.toFixed(2) });

        // Update Database
        await pgPool.query(
            'UPDATE orders SET status = $1, tx_hash = $2 WHERE id = $3',
            ['confirmed', txHash, orderId]
        );

        console.log(`✅ Order ${orderId} Complete! Sold for $${finalAmount.toFixed(2)}\n`);

    } catch (error: any) {
        console.error(error);
        await notifyUser(orderId, 'failed', { error: error.message });
    }
}, { 
    connection: { host: 'localhost', port: 6379 },
    concurrency: 10 
});

console.log('👷 Real-Mode Worker is running...');