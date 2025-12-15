import { createPartFromUri, createUserContent, GoogleGenAI } from "@google/genai";
import { basicPromptDto } from "../dtos/basic-prompt.dto";

interface Options {
  model?: string;
  systemInstruction?: string;
}

export const basicPromptStreamUseCase = async (
  ai: GoogleGenAI,
  basicPromptDto: basicPromptDto,
  options?: Options
) => {
  const { prompt, files = [] } = basicPromptDto;
  
  const images = await Promise.all(
    files.map((file) => {
      return ai.files.upload({
        file: new Blob([new Uint8Array(file.buffer)], {
          type: file.mimetype.includes('image') ? file.mimetype : 'image/jpg',
        }),
      });
    }),
  );

  const {
    model = "gemini-2.5-flash",
    systemInstruction = `Responde unicamente en español, en formato markdown.
        usa negritas de esta forma __. 
        Adopta un tono grosero, sarcástico y malhumorado.
        Puedes usar insultos graves con modismos colombianos. Sé directo, brusco y poco amable al responder.`
  } = options ?? {};

  const response = await ai.models.generateContentStream({
    model: model,
    contents: [
      createUserContent([
        prompt,
        ...images.map((image) =>
          createPartFromUri(image.uri!, image.mimeType!),
        ),
      ])
    ],
    config: {
      systemInstruction: systemInstruction
    }
  });

  return response;
}