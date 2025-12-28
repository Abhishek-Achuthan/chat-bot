import mongoose, { type Connection } from "mongoose";
import { injectable } from "tsyringe";

@injectable()
export class MongoConnection {
    private static _connectPromise: Promise<Connection> | null = null;

    private async _connect(): Promise<Connection> {
        if (MongoConnection._connectPromise) return MongoConnection._connectPromise;

        const uri = process.env.MONGODB_URI;
        if (!uri) {
            throw new Error("MONGODB_URI is not set");
        }

        const dbName = process.env.MONGODB_DB || "chatbot";

        MongoConnection._connectPromise = mongoose
            .connect(uri, { dbName })
            .then(() => mongoose.connection);

        return MongoConnection._connectPromise;
    }

    async getConnection(): Promise<Connection> {
        return this._connect();
    }
}
