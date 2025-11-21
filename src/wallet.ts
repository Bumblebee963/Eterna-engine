import { Keypair, Connection, LAMPORTS_PER_SOL } from '@solana/web3.js';
import fs from 'fs';

export const connection = new Connection('https://api.devnet.solana.com', 'confirmed');

const KEY_FILE = 'wallet.json';

export function getWallet(): Keypair {
    if (fs.existsSync(KEY_FILE)) {
        const secret = JSON.parse(fs.readFileSync(KEY_FILE, 'utf-8'));
        return Keypair.fromSecretKey(new Uint8Array(secret));
    } else {
        const keypair = Keypair.generate();
        fs.writeFileSync(KEY_FILE, JSON.stringify(Array.from(keypair.secretKey)));
        return keypair;
    }
}

async function main() {
    const wallet = getWallet();
    console.log("------------------------------------------------");
    console.log("🔑 Your Public Key (Address):", wallet.publicKey.toBase58());
    console.log("------------------------------------------------");

    const balance = await connection.getBalance(wallet.publicKey);
    console.log(`💰 Current Balance: ${balance / LAMPORTS_PER_SOL} SOL`);
    
    if (balance < 0.1 * LAMPORTS_PER_SOL) {
        console.log("\n⚠️  LOW BALANCE! You need SOL to pay for gas fees.");
        console.log("👉 Go to this URL to get free Devnet SOL:");
        console.log(`   https://faucet.solana.com/`);
        console.log(`   (Paste your address: ${wallet.publicKey.toBase58()})`);
    } else {
        console.log("✅ You have enough SOL to run the Real Engine.");
    }
}

if (require.main === module) {
    main();
}
