import * as readline from 'readline';
import { randomBytes, createCipheriv, createDecipheriv, publicEncrypt, privateDecrypt } from 'crypto';

export let context: {
    username: string | null,
    password: string | null,
    privateKey: string | null,
    publicKeys: Array<{ username: string, publicKey: string }>
} = {
    username: null,
    password: null,
    privateKey: null,
    publicKeys: []
};

export const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

export const log = (msg: string) => {
    // Clear current line and move cursor to beginning
    process.stdout.write('\r\x1b[K');
    console.log(msg);
    // Redisplay the prompt
    rl.prompt(true);
}

export const hybridEncrypt = (message: string, publicKey: string) => {
    // 1. Generate random AES key
    const aesKey = randomBytes(32); // 256 bits
    const iv = randomBytes(16);

    // 2. Encrypt message with AES
    const cipher = createCipheriv('aes-256-gcm', aesKey, iv);
    let encrypted = cipher.update(message, 'utf8', 'base64');
    encrypted += cipher.final('base64');
    const authTag = cipher.getAuthTag();

    // 3. Encrypt AES key with RSA
    const encryptedKey = publicEncrypt(publicKey, aesKey);

    return {
        encryptedMessage: encrypted,
        encryptedKey: encryptedKey.toString('base64'),
        iv: iv.toString('base64'),
        authTag: authTag.toString('base64')
    };
};

export const hybridDecrypt = (
    data: {
        encryptedMessage: string,
        encryptedKey: string,
        iv: string,
        authTag: string
    },
    privateKey: string
) => {
    // 1. Decrypt AES key with RSA
    const aesKey = privateDecrypt(privateKey, Buffer.from(data.encryptedKey, 'base64'));

    // 2. Decrypt message with AES
    const decipher = createDecipheriv('aes-256-gcm', aesKey, Buffer.from(data.iv, 'base64'));
    decipher.setAuthTag(Buffer.from(data.authTag, 'base64'));

    let decrypted = decipher.update(data.encryptedMessage, 'base64', 'utf8');
    decrypted += decipher.final('utf8');

    return decrypted;
};