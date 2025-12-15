import { GoogleGenAI } from '@google/genai';
import sharp from 'sharp';

const fileMimeTypesByExtension = {
  jpg: 'image/jpg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  gif: 'image/gif',
  svg: 'image/svg+xml',
  pdf: 'application/pdf',
  doc: 'application/msword',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  xls: 'application/vnd.ms-excel',
  xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  ppt: 'application/vnd.ms-powerpoint',
  pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
};

interface UploadedFilesOptions {
  transformToPng?: boolean;
}

export const geminiUploadFiles = async (
  ai: GoogleGenAI,
  files: Express.Multer.File[],
  options: UploadedFilesOptions = {},
) => {

  const { transformToPng } = options;
  if(transformToPng){
    const pngUploadedFiles = await Promise.all(
      files.map(async (file) => {
        const buffer = await sharp(file.buffer).png().toBuffer();
        // Convertir Buffer a Uint8Array para que sea compatible con Blob
        return ai.files.upload({
          file: new Blob([new Uint8Array(buffer)], {
            type: 'image/png',
          }),
        });
      })
    );
    return pngUploadedFiles;
  }


  const uploadedFiles = await Promise.all(
    files.map((file) => {
      const fileExtension = file.originalname.split('.').pop() ?? '';
      const fileMimeType: string =
        fileMimeTypesByExtension[fileExtension] ?? '';
      
      // Esto es para cuando el archivo no tiene un mime type reconocido
      const type = file.mimetype.includes('application/octet-stream')
        ? fileMimeType
        : file.mimetype;

      // Convertir Buffer a Uint8Array para que sea compatible con Blob
      return ai.files.upload({
        file: new Blob([new Uint8Array(file.buffer)], {
          type,
        }),
      });
    }),
  );

  return uploadedFiles;
};