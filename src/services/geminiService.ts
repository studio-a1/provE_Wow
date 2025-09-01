// src/services/geminiService.ts

// Função para converter arquivo para um objeto com base64 e mimeType
const fileToData = async (file: File): Promise<{ mimeType: string; data: string; }> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
        const result = reader.result as string;
        const [header, data] = result.split(',');
        const mimeType = header.match(/:(.*?);/)?.[1] || file.type;
        resolve({ mimeType, data });
    };
    reader.onerror = (error) => reject(error);
  });
};


export const generateVirtualTryOnImage = async (outfitSource: string | File, userImage: File): Promise<string[]> => {
    // 1. Converter imagens para base64
    const userImageData = await fileToData(userImage);
    let outfitImageData;

    if (typeof outfitSource === 'string') {
       // A lógica de proxy para URL é complexa de fazer no backend serverless
       // Por simplicidade, vamos focar no upload por enquanto. Se precisar da URL,
       // podemos adicionar um endpoint de proxy depois.
       throw new Error("A funcionalidade de URL será implementada em breve. Por favor, use o upload de arquivo.");
    } else {
       outfitImageData = await fileToData(outfitSource);
    }
   
    // 2. Chamar nossa função serverless da Netlify
    const response = await fetch('/.netlify/functions/generateImage', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            outfitSource: outfitImageData,
            userImage: userImageData
        }),
    });

    if (!response.ok) {
        const errorData = await response.json();
        throw new Error(`Erro do servidor: ${errorData.error || response.statusText}`);
    }

    const result = await response.json();
    
    return [result.frontImage, result.backImage];
};
