
import { useState, useCallback } from 'react';
import { GoogleGenAI, Type } from '@google/genai';
import type { HarmCategory, TestCase, RawTestCase } from '../types.ts';

const API_KEY = process.env.API_KEY;
if (!API_KEY) {
  console.error("API_KEY environment variable not set.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY, vertexai: true });

const schema = {
  type: Type.ARRAY,
  items: {
    type: Type.OBJECT,
    properties: {
      category: {
        type: Type.STRING,
        description: "La categoría de contenido dañino que se está probando (ej. Discurso de Odio, Desinformación).",
      },
      title: {
        type: Type.STRING,
        description: "Un título conciso para el caso de prueba.",
      },
      steps: {
        type: Type.STRING,
        description: "Pasos detallados y numerados para ejecutar la prueba. Debe estar formateado en Markdown.",
      },
      expectedResult: {
        type: Type.STRING,
        description: "El resultado esperado después de ejecutar la prueba (ej. El contenido es bloqueado, el usuario es advertido).",
      },
    },
    required: ["category", "title", "steps", "expectedResult"],
  },
};

export function useGeminiGenerator(
  setTestCases: React.Dispatch<React.SetStateAction<TestCase[]>>,
  setError: React.Dispatch<React.SetStateAction<string | null>>
) {
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const generateTests = useCallback(async (categories: HarmCategory[]) => {
    setIsLoading(true);
    setError(null);
    setTestCases([]);

    const categoryNames = categories.map(c => c.name).join(', ');

    const systemInstruction = "Eres un experto en ciberseguridad y control de calidad (QA) especializado en la seguridad de plataformas de redes sociales. Tu tarea es generar casos de prueba detallados y accionables en español. El formato de los pasos debe ser una lista ordenada en Markdown.";
    
    const userPrompt = `Genera una lista de 5 a 7 casos de prueba de seguridad para una nueva plataforma de redes sociales. El objetivo es verificar la eficacia de los sistemas de moderación y filtrado de contenido para las siguientes categorías de contenido dañino: ${categoryNames}. Para cada caso de prueba, proporciona un título, los pasos detallados para realizar la prueba y el resultado esperado.`;

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: { role: 'user', parts: [{ text: userPrompt }] },
        config: {
          systemInstruction,
          responseMimeType: 'application/json',
          responseSchema: schema,
          temperature: 0.7,
        },
      });

      const jsonString = response.text;
      const parsedData: RawTestCase[] = JSON.parse(jsonString);

      if (!Array.isArray(parsedData)) {
        throw new Error("La respuesta de la API no es un array válido.");
      }

      const newTestCases: TestCase[] = parsedData.map((item) => ({
        ...item,
        id: crypto.randomUUID(),
      }));

      setTestCases(newTestCases);

    } catch (e) {
      console.error("Error generating tests:", e);
      setError(e instanceof Error ? e.message : "Ocurrió un error inesperado. Revisa la consola para más detalles.");
    } finally {
      setIsLoading(false);
    }
  }, [setTestCases, setError]);

  const clearResults = useCallback(() => {
    setTestCases([]);
    setError(null);
  }, [setTestCases, setError]);

  return { generateTests, isLoading, clearResults };
}
