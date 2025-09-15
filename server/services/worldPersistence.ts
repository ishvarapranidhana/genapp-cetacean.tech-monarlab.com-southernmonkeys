import { WorldConfiguration } from '../../client/src/types/WorldTypes';

export interface SavedWorld {
  id: string;
  configuration: WorldConfiguration;
  createdAt: Date;
  updatedAt: Date;
  name?: string;
  description?: string;
}

export class WorldPersistenceService {
  private worlds: Map<string, SavedWorld> = new Map();

  async saveWorld(configuration: WorldConfiguration, metadata?: { name?: string; description?: string }): Promise<SavedWorld> {
    const id = crypto.randomUUID();
    const now = new Date();
    
    const savedWorld: SavedWorld = {
      id,
      configuration,
      createdAt: now,
      updatedAt: now,
      name: metadata?.name || `World ${id.slice(0, 8)}`,
      description: metadata?.description
    };

    this.worlds.set(id, savedWorld);
    
    console.log(`World saved with ID: ${id}`);
    return savedWorld;
  }

  async loadWorld(id: string): Promise<SavedWorld | null> {
    const world = this.worlds.get(id);
    return world || null;
  }

  async updateWorld(id: string, configuration: WorldConfiguration): Promise<SavedWorld | null> {
    const existingWorld = this.worlds.get(id);
    if (!existingWorld) {
      return null;
    }

    const updatedWorld: SavedWorld = {
      ...existingWorld,
      configuration,
      updatedAt: new Date()
    };

    this.worlds.set(id, updatedWorld);
    return updatedWorld;
  }

  async deleteWorld(id: string): Promise<boolean> {
    return this.worlds.delete(id);
  }

  async listWorlds(): Promise<SavedWorld[]> {
    return Array.from(this.worlds.values()).sort(
      (a, b) => b.updatedAt.getTime() - a.updatedAt.getTime()
    );
  }

  async searchWorlds(query: string): Promise<SavedWorld[]> {
    const allWorlds = await this.listWorlds();
    const lowercaseQuery = query.toLowerCase();
    
    return allWorlds.filter(world => 
      world.name?.toLowerCase().includes(lowercaseQuery) ||
      world.description?.toLowerCase().includes(lowercaseQuery) ||
      world.id.toLowerCase().includes(lowercaseQuery)
    );
  }

  getWorldStats(): { totalWorlds: number; frozenWorlds: number; activeWorlds: number } {
    const allWorlds = Array.from(this.worlds.values());
    
    return {
      totalWorlds: allWorlds.length,
      frozenWorlds: allWorlds.filter(w => w.configuration.frozen).length,
      activeWorlds: allWorlds.filter(w => !w.configuration.frozen).length
    };
  }

  async exportWorld(id: string): Promise<string | null> {
    const world = await this.loadWorld(id);
    if (!world) {
      return null;
    }

    return JSON.stringify(world, null, 2);
  }

  async importWorld(worldData: string): Promise<SavedWorld> {
    try {
      const parsedWorld = JSON.parse(worldData) as SavedWorld;
      
      // Generate new ID for imported world
      const newId = crypto.randomUUID();
      const importedWorld: SavedWorld = {
        ...parsedWorld,
        id: newId,
        createdAt: new Date(),
        updatedAt: new Date(),
        name: `${parsedWorld.name} (Imported)`
      };

      this.worlds.set(newId, importedWorld);
      return importedWorld;
    } catch (error) {
      throw new Error(`Failed to import world: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }
}

export const worldPersistenceService = new WorldPersistenceService();
