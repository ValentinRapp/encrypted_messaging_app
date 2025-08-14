import type { Socket } from "socket.io-client";
import { generateKeyPairSync } from 'crypto';
import { context, log } from "./utils";

export const register = async (input: string, socket: Socket) => {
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

    const registerRes = await fetch(`${process.env.HTTP_ENDPOINT}/register`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            username,
            password,
            publicKey
        })
    });

    if (!registerRes.ok) {
        return log('Error registering user: ' + await registerRes.text());
    }

    Bun.write(`keys/${username}.private.pem`, privateKey);
    Bun.write(`keys/${username}.public.pem`, publicKey);

    context.username = username;
    context.password = password;
    context.privateKey = privateKey;
    context.publicKeys = await fetch(`${process.env.HTTP_ENDPOINT}/public_keys`)
        .then(res => res.json())
        .then(data => data as Array<{ username: string, publicKey: string }>);

    log('User registered successfully');
};
