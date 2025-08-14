# Encrypted Chat Application

A simple encrypted messaging application built with Bun, featuring end-to-end encryption using RSA + AES hybrid cryptography.

## ⚠️ Important Disclaimer

**This application is NOT production-ready and NOT scalable.** It's a proof-of-concept implementation with significant limitations:

- No proper key management
- Simple authentication system
- Not suitable for large-scale deployments
- For a production messaging system, consider using **MLS (Messaging Layer Security)** protocol for proper group messaging security and scalability

## Features

- ✅ End-to-end encryption using hybrid RSA-2048 + AES-256-GCM
- ✅ Real-time messaging with Socket.IO
- ✅ User registration and authentication
- ✅ Persistent message storage in MongoDB
- ✅ Multiple user support with individual key pairs
- ✅ Command-line interface

## Architecture

### Client
- **TypeScript** application running on **Bun**
- Socket.IO client for real-time communication
- RSA key pair generation and hybrid encryption
- Interactive CLI with readline

### Server
- **Fastify** web server with Socket.IO integration
- **MongoDB** for user and message persistence
- Password hashing with Bun's built-in bcrypt
- RESTful API + WebSocket endpoints

## Prerequisites

- [Bun](https://bun.sh/) (v1.2.19 or later)
- [MongoDB](https://www.mongodb.com/) instance

## Installation

1. Install dependencies for both server and client:
```bash
# Server
cd server
bun install

# Client
cd ../client
bun install
```

2. Set up environment variables:

**Server** - Create `server/.env`:
```env
MONGODB_URI=mongodb://localhost:27017/
```

**Client** - Create `client/.env`:
```env
WS_ENDPOINT=ws://localhost:3000
HTTP_ENDPOINT=http://localhost:3000
```

## Usage

### Start the Server
```bash
cd server
bun run build
./server
```

### Start the Client
```bash
cd client
bun run build
./client
```

### Commands

Once connected, use these commands in the client:

- `/register <username> <password>` - Register a new user
- `/login <username> <password>` - Login with existing credentials
- `<message>` - Send an encrypted message to all users

### Example Session
```
> /register alice mypassword
User registered successfully

> /login alice mypassword
User logged in successfully

> Hello, this is an encrypted message!
alice: Hello, this is an encrypted message!
```

## How Encryption Works

1. **Registration**: Each user generates an RSA-2048 key pair
2. **Message Encryption**: 
   - Generate random AES-256 key
   - Encrypt message with AES-GCM
   - Encrypt AES key with recipient's RSA public key
   - Store both encrypted message and encrypted key
3. **Message Decryption**:
   - Decrypt AES key using recipient's RSA private key
   - Decrypt message using recovered AES key

This hybrid approach allows for:
- Unlimited message length (AES)
- Strong security (RSA key exchange)
- Authentication and integrity (GCM mode)

## API Endpoints

### HTTP REST API
- `POST /register` - Register new user
- `POST /login` - Authenticate user
- `GET /public_keys` - Get all users' public keys
- `GET /messages?username=<user>` - Get messages for user

### WebSocket Events
- `message` - Send encrypted message
- `broadcast` - Receive encrypted message
- `connect` - Client connected
- `disconnect` - Client disconnected

## File Structure

```
chat/
├── README.md
├── server/
│   ├── index.ts          # Main server application
│   ├── package.json
│   └── tsconfig.json
└── client/
    ├── index.ts          # Main client application
    ├── register.ts       # User registration logic
    ├── login.ts          # User authentication
    ├── broadcast.ts      # Message sending
    ├── utils.ts          # Crypto and utility functions
    ├── keys/             # Generated RSA key pairs
    ├── package.json
    └── tsconfig.json
```

## Security Considerations

### Current Implementation
- RSA-2048 key pairs for each user
- AES-256-GCM for message encryption
- Password hashing with bcrypt
- No key rotation or forward secrecy

### Limitations
- **No Forward Secrecy**: Compromised private keys expose all past messages
- **No Key Rotation**: Same keys used indefinitely
- **Simple Authentication**: Basic username/password
- **No Group Security**: Each message encrypted individually for each recipient
- **Key Distribution**: Public keys stored in plaintext database

### For Production Use
Consider implementing:
- **MLS (Messaging Layer Security)** for group messaging
- **Proper key management** with rotation
- **Certificate pinning**
- **Rate limiting and abuse prevention**
- **Audit logging**

## Dependencies

### Server
- `fastify` - Fast web framework
- `socket.io` - Real-time communication
- `mongodb` - Database driver

### Client
- `socket.io-client` - WebSocket client
- Built-in Node.js crypto module
- Built-in readline for CLI

## Contributing

This is a educational/proof-of-concept project. While contributions are welcome, keep in mind the security limitations mentioned above.

## Acknowledgments

- Built with [Bun](https://bun.sh/) runtime
- Educational project - not intended for production use
