import { io } from 'socket.io-client';
import { register } from './register';
import { rl, log, context, hybridDecrypt } from './utils';
import { login } from './login';
import { broadcast } from './broadcast';

export const endpoint = process.argv[2];

if (!endpoint) {
    console.error('USAGE: ./client [ENDPOINT]');
    process.exit(1);
}

console.log(`Connecting to ${endpoint}...`);
try {
    const handshakeRes = await fetch(`${endpoint}/handshake`);
    if (handshakeRes.ok && (await handshakeRes.text()) === 'Encrypted Messaging App Handshake') {
        process.stdout.write('\x1b[1A\r\x1b[K'); // clear line
        log('Connected to server');
    } else {
        process.stdout.write('\x1b[1A\r\x1b[K'); // clear line
        log('Failed to connect to server');
        process.exit(1);
    }
} catch (error) {
    process.stdout.write('\x1b[1A\r\x1b[K'); // clear line
    log('Failed to connect to server');
    process.exit(1);
}

export const socket = io(endpoint);

socket.on('connect', () => {
    rl.setPrompt('> ');
    rl.prompt();
});

rl.on('line', (input) => {
    if (input.trim()) {
        if (input.startsWith('/register ')) {
            register(input);
        } else if (input.startsWith('/login ')) {
            login(input);
        } else {
            broadcast(input);
        }
    }
    rl.prompt();
});

rl.on('SIGINT', () => {
    console.log('\nGoodbye!');
    process.exit(0);
});

socket.on('broadcast', (username: string, encryptedMessage: { username: string, encrypted: string }[]) => {
    
    if (!context.privateKey) return;

    const message = encryptedMessage.find(msg => msg.username === context.username)?.encrypted;

    if (!message) return;

    log(`${username}: ${hybridDecrypt(JSON.parse(message), context.privateKey)}`);
});

socket.on('new-user', (data: {username: string, publicKey: string}) => {
    log(`New user registered: ${data.username}`);
    context.publicKeys.push({ username: data.username, publicKey: data.publicKey });
});
