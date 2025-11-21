🚀 Solana Order Execution Engine
A high-performance, event-driven backend system that executes token swaps on the Solana blockchain. It automatically routes trades between Raydium and Meteora to find the best price, handles concurrency using queues, and streams real-time status updates to the client via WebSockets.

🌟 Features

Real-time DEX Routing: Queries Raydium and Meteora pools on Devnet to find the best output amount.


Asynchronous Processing: Uses BullMQ and Redis to handle high loads (10 concurrent orders, rate-limited to 100/min) .


Live Status Updates: Streams order lifecycle events (pending → routing → confirmed) to the frontend via WebSockets .


Persistent History: Stores all order details and transaction hashes in PostgreSQL.


Real Execution: Submits actual transactions to the Solana Devnet (Bonus Option A).

🛠️ Tech Stack
Runtime: Node.js & TypeScript

API Framework: Fastify (chosen for low overhead and native WebSocket support).

Queue System: BullMQ + Redis.

Database: PostgreSQL.

Blockchain SDKs: @solana/web3.js

⚡ Quick Start
1. Prerequisites
Ensure you have Docker Desktop installed and running.

2. Start Infrastructure
Run the following commands to start Redis (Queue/Cache) and PostgreSQL (Database):

Bash

# Start Redis Stack (includes visualizer at localhost:8001)
docker run -d --name redis-stack -p 6379:6379 -p 8001:8001 redis/redis-stack:latest

# Start PostgreSQL
docker run -d --name postgres -e POSTGRES_PASSWORD=password123 -p 5433:5432 postgres
3. Install Dependencies
Bash

npm install
4. Run the System
You need 3 separate terminals to run the full system:

Terminal 1: The API Server

Bash

npx ts-node src/api.ts
Terminal 2: The Worker (Processor)

Bash

npx ts-node src/worker.ts
Terminal 3: The Client Open the index.html file in your browser (or drag it into Chrome).

📐 Design Decisions & Architecture
Why Market Orders? 


I chose Market Orders for this implementation because they provide immediate execution certainty. Given the volatility of Devnet pools, Market Orders ensure the transaction lands on-chain without complex off-chain orderbook management.

How to extend to Limit Orders: To support Limit Orders (executing only when a price is hit), we would:

Add a target_price column to the database.

Create a new "Price Watcher" worker (Cron Job).

This worker would poll DEX prices every minute. If current_price <= target_price, it would move the order from a "Holding" queue to the "Execution" queue defined in this project.

WebSocket Architecture
I implemented a Passive Handshake pattern. The client connects to the WebSocket and immediately sends a JSON message containing the orderId. This approach was chosen over URL parameters to avoid compatibility issues with certain proxies or IPv6 network configurations that strip URL query strings.

📡 API Documentation
1. Submit Order
POST /api/orders/execute

Body:

JSON

{
  "inputToken": "SOL",
  "outputToken": "USDC",
  "amount": 5
}
Response:

JSON

{
  "orderId": "order_1763715...",
  "status": "queued"
}
2. WebSocket Stream
URL: ws://127.0.0.1:3000/ws/orders

Handshake: Upon connection, the client must send:

JSON

{ "orderId": "order_1763715..." }
Events: The server streams JSON updates:

{ "status": "pending" }

{ "status": "routing", "bestDex": "Raydium", ... }

{ "status": "confirmed", "txHash": "5s7..." }

🧪 Testing
To verify the system is working:

Open http://localhost:8001 to view the BullMQ queue in Redis.

Check the src/wallet.json file to see your generated Devnet wallet address.

Ensure you have Devnet SOL (airdrop via https://faucet.solana.com).