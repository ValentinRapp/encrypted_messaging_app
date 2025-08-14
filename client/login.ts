import type { Socket } from "socket.io-client";
import { context, log } from "./utils";
import { fetchMessages } from "./fetch_messages";

export const login = async (input: string, socket: Socket) => {
    const [_, username, password] = input.split(' ');

    if (!username || !password) {
        return log('Usage: /login <username> <password>');
    }

    const loginRes = await fetch(`${process.env.HTTP_ENDPOINT}/login`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            username,
            password
        })
    });

    if (!loginRes.ok) {
        return log('Error logging in: ' + await loginRes.text());
    }

    context.username = username;
    context.password = password;
    context.privateKey = await Bun.file(`keys/${username}.private.pem`).text();
    context.publicKeys = await fetch(`${process.env.HTTP_ENDPOINT}/public_keys`)
        .then(res => res.json())
        .then(data => data as Array<{ username: string, publicKey: string }>);

    log('User logged in successfully');

    fetchMessages();
};
