import { io } from 'socket.io-client';
import { register } from './register';
import { rl, log, context, hybridDecrypt } from './utils';
import { login } from './login';
import { broadcast } from './broadcast';

export const socket = io(process.env.WS_ENDPOINT);

socket.on('connect', () => {
    console.log('Connected to server');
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
