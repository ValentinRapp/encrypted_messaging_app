import { endpoint } from ".";
import { context, hybridDecrypt, log } from "./utils";

type Message = {
    username: string;
    encryptedMessage: string;
    createdAt: Date;
};

export const fetchMessages = async () => {
    
    const response = await fetch(`${endpoint}/messages?username=${context.username}`);
    
    if (!response.ok) {
        return log(`Failed to fetch messages: ${await response.text()}`);
    }
    
    const messages = await response.json() as Message[];

    messages.forEach(msg => 
        log(`${msg.username}: ${hybridDecrypt(JSON.parse(msg.encryptedMessage), context.privateKey || '')}`)
    );
};
