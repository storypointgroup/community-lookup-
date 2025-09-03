import type { Express } from "express";
import { createServer, type Server } from "http";
import multer from "multer";
import { storage } from "./storage";
import { parseCommunityCSV, parseSpecialistCSV } from "./utils/csv-parser";
import { normalizeCommunityData, normalizeSpecialistData } from "./utils/data-normalizer";
import { insertCommunitySchema, insertSpecialistSchema } from "@shared/schema";
import { pool } from "./db";
import { incrementalUpdateCommunities, fullReplacementCommunities } from "./utils/smart-update";

const upload = multer({ storage: multer.memoryStorage() });

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Get all communities
  // Get Google Maps API key for frontend
  app.get("/api/google-maps-key", async (req, res) => {
    try {
      const apiKey = process.env.GOOGLE_MAPS_API_KEY;
      res.json({ apiKey: apiKey || null });
    } catch (error) {
      res.status(500).json({ error: "Failed to get API key" });
    }
  });

  app.get("/api/communities", async (req, res) => {
    try {
      const communities = await storage.getCommunities();
      res.json(communities);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch communities" });
    }
  });

  // Get community by ID
  app.get("/api/communities/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const community = await storage.getCommunity(id);
      
      if (!community) {
        return res.status(404).json({ message: "Community not found" });
      }
      
      res.json(community);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch community" });
    }
  });

  // Search communities
  app.get("/api/communities/search", async (req, res) => {
    try {
      const query = req.query.q as string;
      if (!query) {
        return res.status(400).json({ message: "Search query is required" });
      }
      
      const communities = await storage.searchCommunities(query);
      res.json(communities);
    } catch (error) {
      res.status(500).json({ message: "Failed to search communities" });
    }
  });

  // Filter communities
  app.get("/api/communities/filter", async (req, res) => {
    try {
      const filters = {
        state: req.query.state as string,
        careLevel: req.query.careLevel as string,
        brand: req.query.brand as string,
      };
      
      const communities = await storage.filterCommunities(filters);
      res.json(communities);
    } catch (error) {
      res.status(500).json({ message: "Failed to filter communities" });
    }
  });

  // Get all specialists
  app.get("/api/specialists", async (req, res) => {
    try {
      const specialists = await storage.getSpecialists();
      res.json(specialists);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch specialists" });
    }
  });

  // Get specialist by ID
  app.get("/api/specialists/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const specialist = await storage.getSpecialist(id);
      
      if (!specialist) {
        return res.status(404).json({ message: "Specialist not found" });
      }
      
      res.json(specialist);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch specialist" });
    }
  });

  // Upload community CSV with smart update strategies
  app.post("/api/upload/communities", upload.single("csv"), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "No file uploaded" });
      }

      const csvContent = req.file.buffer.toString("utf-8");
      const strategy = req.body.strategy || "incremental"; // Default to incremental
      
      let result;
      
      if (strategy === "incremental") {
        result = await incrementalUpdateCommunities(pool, csvContent);
      } else if (strategy === "full") {
        result = await fullReplacementCommunities(pool, csvContent);
      } else {
        return res.status(400).json({ message: "Invalid strategy. Use 'incremental' or 'full'" });
      }
      
      res.json({ 
        message: "Communities processed successfully", 
        count: result.total,
        added: result.added,
        updated: result.updated,
        unchanged: result.unchanged,
        summary: result.summary,
        strategy: strategy
      });
    } catch (error) {
      console.error("Upload error:", error);
      res.status(500).json({ message: "Failed to process communities" });
    }
  });

  // Upload specialist CSV
  app.post("/api/upload/specialists", upload.single("csv"), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "No file uploaded" });
      }

      const csvContent = req.file.buffer.toString("utf-8");
      const rawSpecialists = parseSpecialistCSV(csvContent);
      const normalizedSpecialists = normalizeSpecialistData(rawSpecialists);
      
      // Validate each specialist
      const validSpecialists = [];
      for (const specialist of normalizedSpecialists) {
        try {
          const validSpecialist = insertSpecialistSchema.parse(specialist);
          validSpecialists.push(validSpecialist);
        } catch (error) {
          console.warn("Invalid specialist data:", error);
        }
      }

      const createdSpecialists = await storage.bulkCreateSpecialists(validSpecialists);
      res.json({ 
        message: "Specialists uploaded successfully", 
        count: createdSpecialists.length,
        specialists: createdSpecialists 
      });
    } catch (error) {
      console.error("Upload error:", error);
      res.status(500).json({ message: "Failed to upload specialists" });
    }
  });

  // Create new community
  app.post("/api/communities", async (req, res) => {
    try {
      const validCommunity = insertCommunitySchema.parse(req.body);
      const community = await storage.createCommunity(validCommunity);
      res.json(community);
    } catch (error) {
      res.status(500).json({ message: "Failed to create community" });
    }
  });

  // Update community
  app.put("/api/communities/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const updates = req.body;
      const community = await storage.updateCommunity(id, updates);
      res.json(community);
    } catch (error) {
      res.status(500).json({ message: "Failed to update community" });
    }
  });

  // Delete community
  app.delete("/api/communities/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      await storage.deleteCommunity(id);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ message: "Failed to delete community" });
    }
  });

  // Clear all data
  app.delete("/api/data", async (req, res) => {
    try {
      await storage.clearAllData();
      res.json({ message: "All data cleared successfully" });
    } catch (error) {
      res.status(500).json({ message: "Failed to clear data" });
    }
  });

  // Floor plan routes
  // Get floor plans for a community
  app.get("/api/communities/:id/floorplans", async (req, res) => {
    try {
      const communityId = parseInt(req.params.id);
      const floorPlans = await storage.getFloorPlans(communityId);
      res.json(floorPlans);
    } catch (error) {
      res.status(500).json({ message: "Failed to get floor plans" });
    }
  });

  // Create floor plan
  app.post("/api/communities/:id/floorplans", async (req, res) => {
    try {
      const communityId = parseInt(req.params.id);
      const floorPlanData = { ...req.body, communityId };
      const floorPlan = await storage.createFloorPlan(floorPlanData);
      res.json(floorPlan);
    } catch (error) {
      res.status(500).json({ message: "Failed to create floor plan" });
    }
  });

  // Update floor plan
  app.put("/api/floorplans/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const updates = req.body;
      const floorPlan = await storage.updateFloorPlan(id, updates);
      res.json(floorPlan);
    } catch (error) {
      res.status(500).json({ message: "Failed to update floor plan" });
    }
  });

  // Delete floor plan
  app.delete("/api/floorplans/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      await storage.deleteFloorPlan(id);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ message: "Failed to delete floor plan" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
