import OpenAI from "openai";

// the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
const openai = new OpenAI({ 
  apiKey: process.env.OPENAI_API_KEY || "default_key"
});

export interface ImageGenerationRequest {
  prompt: string;
  style?: string;
  size?: "1024x1024" | "1792x1024" | "1024x1792";
  quality?: "standard" | "hd";
}

export interface ImageGenerationResponse {
  url: string;
  prompt: string;
  timestamp: number;
}

export class OpenAIService {
  async generateImage(request: ImageGenerationRequest): Promise<ImageGenerationResponse> {
    try {
      const enhancedPrompt = this.enhancePromptForLiquidPlastic(request.prompt, request.style);
      
      const response = await openai.images.generate({
        model: "dall-e-3",
        prompt: enhancedPrompt,
        n: 1,
        size: request.size || "1024x1024",
        quality: request.quality || "standard",
        style: "vivid"
      });

      if (!response.data?.[0]?.url) {
        throw new Error("No image URL returned from OpenAI");
      }

      return {
        url: response.data[0].url,
        prompt: enhancedPrompt,
        timestamp: Date.now()
      };
    } catch (error) {
      console.error("OpenAI image generation error:", error);
      throw new Error(`Failed to generate image: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  async generateMultipleImages(requests: ImageGenerationRequest[]): Promise<ImageGenerationResponse[]> {
    const results = await Promise.allSettled(
      requests.map(request => this.generateImage(request))
    );

    return results
      .filter((result): result is PromiseFulfilledResult<ImageGenerationResponse> => 
        result.status === 'fulfilled')
      .map(result => result.value);
  }

  private enhancePromptForLiquidPlastic(basePrompt: string, style?: string): string {
    const liquidPlasticEnhancement = `
      brilliant liquid plastic material, translucent, reflective surface, 
      smooth flowing curves, vibrant colors, glossy finish, 
      light refraction, modern 3D render style, high quality, 
      professional lighting, studio environment
    `;

    const styleModifier = style ? `, ${style} aesthetic` : '';
    
    return `${basePrompt}, ${liquidPlasticEnhancement}${styleModifier}`;
  }

  async analyzeImageContent(imageUrl: string): Promise<string> {
    try {
      const response = await openai.chat.completions.create({
        model: "gpt-5",
        messages: [
          {
            role: "user",
            content: [
              {
                type: "text",
                text: "Analyze this image and describe its content, colors, style, and visual elements in detail."
              },
              {
                type: "image_url",
                image_url: { url: imageUrl }
              }
            ],
          },
        ],
        max_tokens: 300,
      });

      return response.choices[0]?.message?.content || "Unable to analyze image";
    } catch (error) {
      console.error("Image analysis error:", error);
      throw new Error(`Failed to analyze image: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  async generatePromptVariations(basePrompt: string, count: number = 3): Promise<string[]> {
    try {
      const response = await openai.chat.completions.create({
        model: "gpt-5",
        messages: [
          {
            role: "system",
            content: "You are a creative assistant that generates variations of image prompts for brilliant liquid plastic 3D objects. Maintain the core concept while adding creative variations."
          },
          {
            role: "user",
            content: `Generate ${count} creative variations of this prompt for brilliant liquid plastic objects: "${basePrompt}". Return only the prompts as a JSON array.`
          }
        ],
        response_format: { type: "json_object" },
      });

      const result = JSON.parse(response.choices[0]?.message?.content || '{"prompts": []}');
      return result.prompts || [basePrompt];
    } catch (error) {
      console.error("Prompt variation generation error:", error);
      return [basePrompt]; // Fallback to original prompt
    }
  }
}

export const openaiService = new OpenAIService();
