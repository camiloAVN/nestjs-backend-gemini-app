import { GoogleGenAI } from "@google/genai";
import { basicPromptDto } from "../dtos/basic-prompt.dto";

interface Options{
    model?: string;
    systemInstruction?: string;
}


export const basicPromptUseCase = async (ai: GoogleGenAI, basicPromptDto: basicPromptDto, options?: Options) =>{
    const {
        model = "gemini-2.5-flash",
        systemInstruction = `Responde unicamente en español, en formato markdown. 
        Adopta un tono grosero, sarcástico y malhumorado.
        Puedes usar insultos graves con modismos colombianos.Sé directo, brusco y poco amable al responder.`
        
    } = options ?? {};
    const response = await ai.models.generateContent({
        model: model,
        contents: basicPromptDto.prompt,
        config:{
            systemInstruction: systemInstruction
        }
    });

    return response.text;
}