import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import { openai } from "./openai";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Analyze URL
  app.post(api.analyze.path, async (req, res) => {
    try {
      const { url } = api.analyze.input.parse(req.body);

      // AI Analysis
      const prompt = `Analyze this URL for cybersecurity threats: "${url}".
      
      Determine if it is SAFE, MALICIOUS, or SUSPICIOUS.
      Provide a confidence score (0-100).
      Provide a short explanation (max 2 sentences).
      Extract features:
      - urlLength: number
      - hasIp: boolean (is IP address)
      - numDots: number
      - suspiciousKeywords: boolean (e.g. login, verify, update in weird places)
      
      Return ONLY valid JSON in this format:
      {
        "prediction": "SAFE" | "MALICIOUS" | "SUSPICIOUS",
        "confidence": number,
        "explanation": "string",
        "features": {
          "urlLength": number,
          "hasIp": boolean,
          "numDots": number,
          "suspiciousKeywords": boolean
        }
      }`;

      const response = await openai.chat.completions.create({
        model: "gpt-5.1",
        messages: [{ role: "user", content: prompt }],
        response_format: { type: "json_object" },
      });

      const content = response.choices[0].message.content || "{}";
      const result = JSON.parse(content);

      // Save to DB
      const scan = await storage.createScan({
        url,
        prediction: result.prediction || "SUSPICIOUS",
        confidence: result.confidence || 0,
        explanation: result.explanation || "Analysis failed to return proper explanation.",
        features: result.features || {},
      });

      res.json(scan);
    } catch (err) {
      console.error("Analysis Error:", err);
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      res.status(500).json({ message: "Internal Server Error" });
    }
  });

  // Submit Feedback
  app.post(api.feedback.path, async (req, res) => {
    try {
      const input = api.feedback.input.parse(req.body);
      const item = await storage.createFeedback(input);
      res.json(item);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      res.status(500).json({ message: "Internal Server Error" });
    }
  });

  // Get History
  app.get(api.history.path, async (req, res) => {
    const scans = await storage.getScans();
    res.json(scans);
  });

  // Seed Data
  const existingScans = await storage.getScans();
  if (existingScans.length === 0) {
    await storage.createScan({
      url: "https://www.google.com",
      prediction: "SAFE",
      confidence: 99,
      explanation: "This is a known legitimate search engine URL.",
      features: { urlLength: 22, hasIp: false, numDots: 2, suspiciousKeywords: false },
    });
    await storage.createScan({
      url: "http://secure-login-update-account.com",
      prediction: "MALICIOUS",
      confidence: 85,
      explanation: "Contains keywords associated with phishing attempts (login, update, account).",
      features: { urlLength: 36, hasIp: false, numDots: 1, suspiciousKeywords: true },
    });
  }

  return httpServer;
}
