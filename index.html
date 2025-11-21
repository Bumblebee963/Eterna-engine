import Fastify from 'fastify';
import websocket from '@fastify/websocket';
import cors from '@fastify/cors';
import { Queue } from 'bullmq';
import { createClient } from 'redis';
import { initDB, pgPool } from './db';

const fastify = Fastify({ logger: true });

fastify.register(cors, { origin: '*' });
fastify.register(websocket);

const orderQueue = new Queue('order-queue', {
    connection: { host: '127.0.0.1', port: 6379 }
});

const redisSubscriber = createClient({ url: 'redis://127.0.0.1:6379' });
redisSubscriber.connect().catch(err => console.error('❌ Global Redis Error:', err));

fastify.post('/api/orders/execute', async (request, reply) => {
    const { inputToken, outputToken, amount } = request.body as any;
    if (!inputToken || !outputToken || !amount) {
        return reply.status(400).send({ error: 'Missing required fields' });
    }

    const orderId = `order_${Date.now()}`;
    console.log(`📝 API Received Order: ${orderId}`);

    await pgPool.query(
        'INSERT INTO orders (id, status, input_token, output_token, amount) VALUES ($1, $2, $3, $4, $5)',
        [orderId, 'pending', inputToken, outputToken, amount]
    );

    await orderQueue.add('execute-trade', { orderId, inputToken, outputToken, amount });

    return reply.send({ orderId, status: 'queued' });
});

fastify.get('/ws/orders', { websocket: true }, (connection, req) => {
    console.log("🔌 Client Socket Open. Waiting for message...");

    connection.socket.on('message', async (message: any) => {
        console.log(`📩 Raw Message Received: ${message.toString()}`);

        try {
            const data = JSON.parse(message.toString());
            
            if (data.orderId) {
                console.log(`✅ Parsed ID: ${data.orderId}`);
                
                connection.socket.send(JSON.stringify({ status: 'debug', message: 'Server received Handshake' }));

                const channel = `updates:${data.orderId}`;
                const localSubscriber = redisSubscriber.duplicate();

                console.log("⏳ Connecting to Redis Subscriber...");
                
                await localSubscriber.connect();
                console.log("✅ Redis Connected. Subscribing...");
                
                await localSubscriber.subscribe(channel, (msg) => {
                    console.log(`📤 Sending Update to Client: ${msg}`);
                    connection.socket.send(msg);
                });

                connection.socket.on('close', () => {
                    console.log("🔒 Client Closed. Disconnecting Redis.");
                    localSubscriber.disconnect();
                });
            }
        } catch (err) {
            console.error("❌ Processing Error:", err);
            connection.socket.send(JSON.stringify({ status: 'error', message: 'Server Error' }));
        }
    });
});

const start = async () => {
    try {
        await initDB();
        await fastify.listen({ port: 3000, host: '0.0.0.0' });
        console.log('🚀 Server running at http://0.0.0.0:3000');
    } catch (err) {
        fastify.log.error(err);
        process.exit(1);
    }
};

start();
