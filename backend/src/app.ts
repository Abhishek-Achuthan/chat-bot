import express, { Express } from 'express';
import 'reflect-metadata';
import dotenv from 'dotenv';
import { container } from 'tsyringe';
import './infrastructure/service/container'
import { ChatController } from './presentation/controller/ChatController';

dotenv.config();


import cors from 'cors';

class Server {
    private _app: Express;

    constructor() {
        this._app = express();
        this._app.disable('x-powered-by');
        this._app.use(express.json({ limit: '1mb' }));
        const corsOrigin = process.env.CORS_ORIGIN;
        this._app.use(cors(corsOrigin ? { origin: corsOrigin } : undefined));

        const chatController = container.resolve(ChatController);

        this._app.get('/health', (_req, res) => {
            res.json({ status: 'ok' });
        });

        this._app.post('/chat', async (req, res) => {
            await chatController.handleChat(req, res);
        })

        this._app.get('/chat/history/:sessionId', async (req, res) => {
            await chatController.handleHistory(req, res);
        })
        this.listen();
    }

    listen() {
        const PORT = Number(process.env.PORT) || 3111
        this._app.listen(PORT, () => {
            console.log('Server started at port :', PORT);
        })
    }

}

const server = new Server();
