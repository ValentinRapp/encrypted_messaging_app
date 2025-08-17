import Fastify from 'fastify';
import { MongoClient } from 'mongodb';
import { Server } from 'socket.io';

const app = Fastify({
    logger: true
});

if (!process.env.MONGODB_URI) {
    console.error('MongoDB URI is not defined');
    process.exit(1);
}

const db = new MongoClient(process.env.MONGODB_URI).db("chat");

app.get('/handshake', (req, res) => {
    res.send('Encrypted Messaging App Handshake');
});

app.post('/login', async (req, res) => {
    const { username, password } = req.body as { username?: string, password?: string };

    if (!username || !password) {
        return res.status(400).send('username and password are required');
    }

    const user = await db.collection("users").findOne({ username });

    if (!user) {
        return res.status(400).send('User not found');
    }

    if (!await Bun.password.verify(password, user.password)) {
        return res.status(400).send('Invalid password');
    }

    return res.send('User logged in successfully');
});

app.get('/public_keys', async (req, res) => {
    const users = await db.collection("users").find({}, { projection: { _id: 0, username: 1, publicKey: 1 } }).toArray();
    res.send(users);
});

app.get('/messages', async (req, res) => {

    const { username } = req.query as { username?: string };

    if (!username) {
        return res.status(400).send('username is required');
    }

    const messagesReq = await db.collection("messages")
        .find({}, { projection: { _id: 0, username: 1, encryptedMessage: 1, createdAt: 1 } })
        .toArray();

    const messages = messagesReq.map(msg => ({
        username: msg.username,
        encryptedMessage: msg.encryptedMessage.find((encrypted: any) => encrypted.username === username)?.encrypted,
        createdAt: msg.createdAt
    }))
        .filter(msg => msg.encryptedMessage); // Filter out messages that don't have the user's encrypted message

    res.send(messages);
});

await app.ready();

const io = new Server(app.server, {
    cors: {
        origin: "*",
    }
});

io.on('connection', (socket) => {
    console.log('A user connected:', socket.id);

    socket.on('message', async ( data: {
        username: string,
        password: string,
        encryptedMessage: { username: string, encrypted: string }[]
    }) => {
        console.log('Message received from:', data.username);

        const user = await db.collection("users").findOne({ username: data.username });
        if (!user) {
            console.error('User not found');
            return;
        }
        if (!await Bun.password.verify(data.password, user.password)) {
            console.error('Invalid password');
            return;
        }

        await db.collection("messages").insertOne({
            username: data.username,
            encryptedMessage: data.encryptedMessage,
            createdAt: new Date()
        });

        socket.broadcast.emit('broadcast', data.username, data.encryptedMessage);
    });

    socket.on('register', async (data: {
        username: string,
        password: string,
        publicKey: string
    }) => {
        if (!data.username || !data.password || !data.publicKey) {
            return socket.emit('register-status', { code: 400, message: 'username, password, and publicKey are required' });
        }

        if (await db.collection("users").findOne({ username: data.username })) {
            return socket.emit('register-status', { code: 400, message: 'User already exists' });
        }

        await db.collection("users").insertOne({
            username: data.username,
            password: await Bun.password.hash(data.password),
            publicKey: data.publicKey
        });

        socket.emit('register-status', { code: 200, message: 'User registered successfully' });
        socket.broadcast.emit('new-user', { username: data.username, publicKey: data.publicKey });
    });

    socket.on('disconnect', () => {
        console.log('user disconnected');
    });
});

app.listen({ port: 3000 }, (err, address) => {
    if (err) {
        app.log.error(err);
        process.exit(1);
    }
    app.log.info(`Server listening at ${address}`);
});
