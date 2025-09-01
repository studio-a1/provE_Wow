// netlify/functions/generateImage.ts
import { GoogleGenAI, Part, Modality } from "@google/genai";

// A chave de API será pega das variáveis de ambiente da Netlify
if (!process.env.API_KEY) {
    return {
        statusCode: 500,
        body: JSON.stringify({ error: "API_KEY environment variable not set." }),
    };
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// A função principal que a Netlify irá executar
exports.handler = async function(event) {
    if (event.httpMethod !== 'POST') {
        return { statusCode: 405, body: 'Method Not Allowed' };
    }

    try {
        const { outfitSource, userImage } = JSON.parse(event.body);

        // A lógica de conversão e chamada da API Gemini vai aqui
        // (Esta é uma simplificação, você precisará adaptar o recebimento
        // dos arquivos base64 do frontend)

        const outfitImagePart: Part = { inlineData: outfitSource };
        const userImagePart: Part = { inlineData: userImage };

        const imageEditingModel = 'gemini-2.5-flash-image-preview';

        // --- Lógica para gerar imagem de FRENTE ---
        const frontPrompt = `Composição de imagem: Sobreponha a peça de roupa da segunda imagem no corpo do sujeito da primeira imagem. Gere uma fotografia realista de corpo inteiro, mostrando o sujeito dos pés à cabeça em um fundo de estúdio branco e limpo. Preserve completamente a aparência do sujeito original (rosto, cabelo, tipo de corpo). A iluminação deve ser consistente.`;
        const frontResult = await ai.models.generateContent({
            model: imageEditingModel,
            contents: { parts: [userImagePart, outfitImagePart, { text: frontPrompt }] },
            config: { responseModalities: [Modality.IMAGE, Modality.TEXT] },
        });
        // ... (adicionar tratamento de erro e bloqueio aqui como no original)
        const frontImagePart = frontResult.candidates?.[0]?.content?.parts?.find(p => p.inlineData);
        if (!frontImagePart?.inlineData) throw new Error("Falha ao gerar imagem de frente.");
        
        // --- Lógica para gerar imagem de COSTAS ---
        const backPrompt = `Composição de imagem: Usando a imagem de entrada (visão frontal) como referência, gere a visão de costas correspondente. Mantenha o mesmo sujeito, peça de roupa, fundo de estúdio branco e limpo, e estilo fotográfico. A imagem deve ser de corpo inteiro, dos pés à cabeça.`;
        const backResult = await ai.models.generateContent({
            model: imageEditingModel,
            contents: { parts: [frontImagePart, { text: backPrompt }] },
            config: { responseModalities: [Modality.IMAGE, Modality.TEXT] },
        });
        // ... (adicionar tratamento de erro e bloqueio aqui)
        const backImagePart = backResult.candidates?.[0]?.content?.parts?.find(p => p.inlineData);
        if (!backImagePart?.inlineData) throw new Error("Falha ao gerar imagem de costas.");

        return {
            statusCode: 200,
            body: JSON.stringify({
                frontImage: `data:${frontImagePart.inlineData.mimeType};base64,${frontImagePart.inlineData.data}`,
                backImage: `data:${backImagePart.inlineData.mimeType};base64,${backImagePart.inlineData.data}`,
            }),
        };

    } catch (err) {
        console.error(err);
        return {
            statusCode: 500,
            body: JSON.stringify({ error: err.message }),
        };
    }
};
