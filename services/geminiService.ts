import { GoogleGenAI } from "@google/genai";

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  throw new Error("API key for Gemini is not configured. Please set the API_KEY environment variable.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

const fileToGenerativePart = (base64Data: string, mimeType: string) => {
  return {
    inlineData: {
      data: base64Data,
      mimeType,
    },
  };
};

export async function convertImageToLatex(base64Data: string, mimeType: string): Promise<string> {
  try {
    const model = 'gemini-2.5-flash';
    const prompt = "Analyze the image and extract the mathematical formula(s). If the image contains a single, continuous formula or derivation, provide its complete LaTeX code on a single line. If there are multiple, clearly separate formulas, provide the LaTeX code for each on a new line. Do not include any explanations, introductory text, or markdown formatting like ```latex ... ```. The output should be only the raw LaTeX code.";

    const imagePart = fileToGenerativePart(base64Data, mimeType);
    const textPart = { text: prompt };

    const response = await ai.models.generateContent({
      model: model,
      contents: { parts: [imagePart, textPart] },
    });

    const resultText = response.text;

    if (typeof resultText !== 'string') {
        const blockReason = response.promptFeedback?.blockReason;
        if (blockReason) {
            throw new Error(`A imagem foi bloqueada por motivos de segurança. Motivo: ${blockReason}.`);
        }
        throw new Error("A resposta do modelo não continha texto. Verifique se a imagem é válida.");
    }
    
    const lines = resultText.trim().split('\n');
    const processedLines = lines.map(line => {
      let processedLine = line.trim();
      
      // Remove surrounding $ or $$ delimiters that the model might add.
      if (processedLine.startsWith('$$') && processedLine.endsWith('$$')) {
        processedLine = processedLine.substring(2, processedLine.length - 2).trim();
      } else if (processedLine.startsWith('$') && processedLine.endsWith('$')) {
        processedLine = processedLine.substring(1, processedLine.length - 1).trim();
      }
      
      // Add a thin space \, around binary operators, but only within fractions.
      processedLine = processedLine.replace(/\\frac\{([^}]+)\}\{([^}]+)\}/g, (match, numerator, denominator) => {
        const addSpacing = (text: string) => {
          let spacedText = text.replace(/\s*([+\-=])\s*/g, '$1'); // Normalize spaces
          // Add space around binary operators
          spacedText = spacedText.replace(/(?<=[0-9a-zA-Z)\]}])([+\-=])/g, '\\,$1\\,');
          return spacedText;
        };
        
        const spacedNumerator = addSpacing(numerator);
        const spacedDenominator = addSpacing(denominator);
        
        return `\\frac{${spacedNumerator}}{${spacedDenominator}}`;
      });
      
      // If the line contains any letters (excluding LaTeX command names), wrap it with \rm{} to make it non-italic.
      // This rule should not apply to complex structures like matrices to avoid rendering errors.
      const lineWithoutCommands = processedLine.replace(/\\[a-zA-Z]+/g, '');
      const hasLetters = /[a-zA-Z]/.test(lineWithoutCommands);
      const hasComplexStructure = /\\begin\{/.test(processedLine);

      if (processedLine && hasLetters && !hasComplexStructure) {
        return `\\rm{${processedLine}}`;
      }

      return processedLine;
    });

    const finalResult = processedLines.filter(line => line).join('\n');


    if (!finalResult) {
      throw new Error("O modelo retornou uma resposta vazia. A imagem pode não conter uma fórmula clara.");
    }

    return finalResult;
  } catch (error) {
    console.error("Error converting image to LaTeX:", error);
    const errorMessage = error instanceof Error ? error.message : "An unknown error occurred with the Gemini API.";
    if (error instanceof Error && (
        error.message.startsWith("A imagem foi bloqueada") || 
        error.message.startsWith("A resposta do modelo") ||
        error.message.startsWith("O modelo retornou uma resposta vazia")
    )) {
      throw error;
    }
    throw new Error(`Falha na conversão da imagem: ${errorMessage}`);
  }
}