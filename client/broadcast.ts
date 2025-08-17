import { context, hybridEncrypt, log } from "./utils";
import { socket } from './index'

export const broadcast = async (message: string) => {

    if (!context.username) {
        return log('You must be logged in to broadcast messages.');
    } else if (!message) {
        return log('Usage: /broadcast <message>');
    }

    const encryptedMessage = context.publicKeys.map(user => {
        return {
            username: user.username,
            // encrypted: publicEncrypt(user.publicKey, Buffer.from(message)).toString('base64')
            encrypted: JSON.stringify(hybridEncrypt(message, user.publicKey))
        }
    });

    socket.emit('message', {
        username: context.username,
        password: context.password,
        encryptedMessage
    });

    process.stdout.write('\x1b[1A\r\x1b[K'); // clear line
    log(`${context.username}: ${message}`);
}