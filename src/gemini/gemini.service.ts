import { Injectable } from '@nestjs/common';
import { basicPromptDto } from './dtos/basic-prompt.dto';
import { Content, GoogleGenAI } from "@google/genai";
import { basicPromptUseCase } from './use-cases/basic-prompt.use-case';
import { basicPromptStreamUseCase } from './use-cases/basic-prompt-stream.use-case';
import { chatPromptStreamUseCase } from './use-cases/chat-prompt-stream.use-case';
import { ChatPromptDto } from './dtos/chat-prompt.dto';
import { ImageGenerationDto } from './dtos/image-generation.dto';
import { imageGenerationUseCase } from './use-cases/image-generation.use-case';

@Injectable()
export class GeminiService {
    
    private ai = new GoogleGenAI({
        apiKey: process.env.GEMINI_API_KEY,
    });
    private chathistory = new Map<string, Content[]>();

    async basicPrompt(basicPromptDto: basicPromptDto) {

        return basicPromptUseCase(this.ai, basicPromptDto);

    }
    async basicPromptStream(basicPromptDto: basicPromptDto) {

        return basicPromptStreamUseCase(this.ai, basicPromptDto);

    }
    async chatStream(chatPromptDto: ChatPromptDto) {

        const chatHistory = this.getChatHistory(chatPromptDto.chatId);
        return chatPromptStreamUseCase(this.ai, chatPromptDto,{
            history: chatHistory,
        });

    }

    saveMessage(chatId:string, message: Content){
        const messages = this.getChatHistory(chatId);
        messages.push(message);
        this.chathistory.set(chatId, messages);
    }
    getChatHistory(chatId: string) {
        return structuredClone(this.chathistory.get(chatId) ?? []);
    }
    imageGeneration(imageGenerationDto: ImageGenerationDto){
        return imageGenerationUseCase(this.ai, imageGenerationDto);
    }
}
