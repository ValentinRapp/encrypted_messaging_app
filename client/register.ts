import { generateKeyPairSync } from 'crypto';
import { context, log } from "./utils";
import { socket } from './index'

export const register = async (input: string) => {
    const [_, username, password] = input.split(' ');

    if (!username || !password) {
        return log('Usage: /register <username> <password>');
    }

    const { publicKey, privateKey } = generateKeyPairSync('rsa', {
        modulusLength: 2048,
        publicKeyEncoding: {
            type: 'spki',
            format: 'pem'
        },
        privateKeyEncoding: {
            type: 'pkcs8',
            format: 'pem'
        }
    });

    socket.emit('register', {
        username,
        password,
        publicKey
    });

    socket.once('register-status', async (status: { code: number, message: string }) => {
        if (status.code === 200) {
            log('Registration successful');
            context.username = username;
            context.password = password;
            context.privateKey = privateKey;
            Bun.write(`keys/${username}.private.pem`, privateKey);
            Bun.write(`keys/${username}.public.pem`, publicKey);
            context.publicKeys = await fetch(`${process.env.HTTP_ENDPOINT}/public_keys`)
                .then(res => res.json())
                .then(data => data as Array<{ username: string, publicKey: string }>);
        } else {
            log('Registration failed: ' + status.message);
        }
    });
};
