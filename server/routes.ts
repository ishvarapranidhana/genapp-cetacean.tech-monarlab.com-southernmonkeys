import type { Express } from "express";
import { createServer, type Server } from "http";
import { openaiService } from "./services/openai";
import { worldPersistenceService } from "./services/worldPersistence";
import { WorldConfiguration } from "../client/src/types/WorldTypes";

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Image generation endpoint
  app.post("/api/generate-image", async (req, res) => {
    try {
      const { prompt, style, size, quality } = req.body;
      
      if (!prompt) {
        return res.status(400).json({ error: "Prompt is required" });
      }

      const result = await openaiService.generateImage({
        prompt,
        style,
        size,
        quality
      });

      res.json(result);
    } catch (error) {
      console.error("Image generation error:", error);
      res.status(500).json({ error: error instanceof Error ? error.message : 'Unknown error' });
    }
  });

  // Batch image generation
  app.post("/api/generate-images", async (req, res) => {
    try {
      const { requests } = req.body;
      
      if (!Array.isArray(requests) || requests.length === 0) {
        return res.status(400).json({ error: "Requests array is required" });
      }

      const results = await openaiService.generateMultipleImages(requests);
      res.json({ results });
    } catch (error) {
      console.error("Batch image generation error:", error);
      res.status(500).json({ error: error instanceof Error ? error.message : 'Unknown error' });
    }
  });

  // Generate prompt variations
  app.post("/api/generate-prompt-variations", async (req, res) => {
    try {
      const { prompt, count = 3 } = req.body;
      
      if (!prompt) {
        return res.status(400).json({ error: "Prompt is required" });
      }

      const variations = await openaiService.generatePromptVariations(prompt, count);
      res.json({ variations });
    } catch (error) {
      console.error("Prompt variation error:", error);
      res.status(500).json({ error: error instanceof Error ? error.message : 'Unknown error' });
    }
  });

  // Analyze image content
  app.post("/api/analyze-image", async (req, res) => {
    try {
      const { imageUrl } = req.body;
      
      if (!imageUrl) {
        return res.status(400).json({ error: "Image URL is required" });
      }

      const analysis = await openaiService.analyzeImageContent(imageUrl);
      res.json({ analysis });
    } catch (error) {
      console.error("Image analysis error:", error);
      res.status(500).json({ error: error instanceof Error ? error.message : 'Unknown error' });
    }
  });

  // World persistence endpoints
  app.post("/api/world/save", async (req, res) => {
    try {
      const configuration: WorldConfiguration = req.body;
      const metadata = req.body.metadata || {};
      
      if (!configuration) {
        return res.status(400).json({ error: "World configuration is required" });
      }

      const savedWorld = await worldPersistenceService.saveWorld(configuration, metadata);
      res.json(savedWorld);
    } catch (error) {
      console.error("World save error:", error);
      res.status(500).json({ error: error instanceof Error ? error.message : 'Unknown error' });
    }
  });

  app.get("/api/world/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const world = await worldPersistenceService.loadWorld(id);
      
      if (!world) {
        return res.status(404).json({ error: "World not found" });
      }

      res.json(world);
    } catch (error) {
      console.error("World load error:", error);
      res.status(500).json({ error: error instanceof Error ? error.message : 'Unknown error' });
    }
  });

  app.put("/api/world/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const configuration: WorldConfiguration = req.body;
      
      const updatedWorld = await worldPersistenceService.updateWorld(id, configuration);
      
      if (!updatedWorld) {
        return res.status(404).json({ error: "World not found" });
      }

      res.json(updatedWorld);
    } catch (error) {
      console.error("World update error:", error);
      res.status(500).json({ error: error instanceof Error ? error.message : 'Unknown error' });
    }
  });

  app.delete("/api/world/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const deleted = await worldPersistenceService.deleteWorld(id);
      
      if (!deleted) {
        return res.status(404).json({ error: "World not found" });
      }

      res.json({ success: true });
    } catch (error) {
      console.error("World delete error:", error);
      res.status(500).json({ error: error instanceof Error ? error.message : 'Unknown error' });
    }
  });

  app.get("/api/worlds", async (req, res) => {
    try {
      const { search } = req.query;
      
      let worlds;
      if (search && typeof search === 'string') {
        worlds = await worldPersistenceService.searchWorlds(search);
      } else {
        worlds = await worldPersistenceService.listWorlds();
      }

      res.json({ worlds });
    } catch (error) {
      console.error("World list error:", error);
      res.status(500).json({ error: error instanceof Error ? error.message : 'Unknown error' });
    }
  });

  app.get("/api/world-stats", async (req, res) => {
    try {
      const stats = worldPersistenceService.getWorldStats();
      res.json(stats);
    } catch (error) {
      console.error("World stats error:", error);
      res.status(500).json({ error: error instanceof Error ? error.message : 'Unknown error' });
    }
  });

  app.get("/api/world/:id/export", async (req, res) => {
    try {
      const { id } = req.params;
      const exportData = await worldPersistenceService.exportWorld(id);
      
      if (!exportData) {
        return res.status(404).json({ error: "World not found" });
      }

      res.setHeader('Content-Type', 'application/json');
      res.setHeader('Content-Disposition', `attachment; filename="world_${id}.json"`);
      res.send(exportData);
    } catch (error) {
      console.error("World export error:", error);
      res.status(500).json({ error: error instanceof Error ? error.message : 'Unknown error' });
    }
  });

  app.post("/api/world/import", async (req, res) => {
    try {
      const { worldData } = req.body;
      
      if (!worldData) {
        return res.status(400).json({ error: "World data is required" });
      }

      const importedWorld = await worldPersistenceService.importWorld(worldData);
      res.json(importedWorld);
    } catch (error) {
      console.error("World import error:", error);
      res.status(500).json({ error: error instanceof Error ? error.message : 'Unknown error' });
    }
  });

  // Health check endpoint
  app.get("/api/health", (req, res) => {
    res.json({ 
      status: "healthy", 
      timestamp: new Date().toISOString(),
      services: {
        openai: !!process.env.OPENAI_API_KEY,
        worldPersistence: true
      }
    });
  });

  const httpServer = createServer(app);
  return httpServer;
}
