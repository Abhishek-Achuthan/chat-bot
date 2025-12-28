import { container } from "tsyringe";
import { AIService } from "./AIService";
import type { IAIService } from "../../application/service/IAIService";
import { IChatUseCase } from "../../application/useCases.ts/IChatUseCase";
import { ChatUseCase } from "../../application/useCases.ts/ChatUseCase";
import { MongoConnection } from "../db/MongoConnection";
import type { IChatHistoryRepository } from "../../application/repository/IChatHistoryRepository";
import { MongoChatHistoryRepository } from "../repository/MongoChatHistoryRepository";

container.registerSingleton<IAIService>("IAIService", AIService);

container.registerSingleton<IChatUseCase>("IChatUseCase", ChatUseCase);

container.registerSingleton(MongoConnection, MongoConnection);

container.registerSingleton<IChatHistoryRepository>(
  "IChatHistoryRepository",
  MongoChatHistoryRepository
);
