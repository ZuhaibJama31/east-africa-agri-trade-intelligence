import express from "express";
import path from "path";
import fs from "fs/promises";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;
const DB_PATH = path.join(process.cwd(), "src", "data", "db.json");

app.use(express.json());

const LARAVEL_URL = process.env.LARAVEL_URL ;

async function checkLaravelStatus(): Promise<{ online: boolean; error?: string }> {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 8000);
    const res = await fetch(`${LARAVEL_URL}/api`, {
      signal: controller.signal,
      headers: {
        "ngrok-skip-browser-warning": "69420",
        "User-Agent": "Mozilla/5.0",
        "Accept": "application/json"
      }
    });
    clearTimeout(timeoutId);

    const contentType = res.headers.get("content-type") || "";
    if (!res.ok || !contentType.includes("application/json")) {
      return { 
        online: false, 
        error: `Laravel returned ${res.status} ${res.statusText} with content-type ${contentType}. Expected JSON API response.` 
      };
    }

    return { online: true };
  } catch (err: any) {
    console.error(`Laravel connectivity check failed to ${LARAVEL_URL}:`, err);
    return { online: false, error: err.message || String(err) };
  }
}

async function proxyToLaravel(req: express.Request, res: express.Response) {
  try {
    const url = `${LARAVEL_URL}${req.originalUrl}`;
    const headers: Record<string, string> = {};
    for (const [key, value] of Object.entries(req.headers)) {
      if (typeof value === "string") {
        headers[key] = value;
      }
    }
    delete headers["host"];
    // Ensure we bypass the ngrok browser warning screen
    headers["ngrok-skip-browser-warning"] = "69420";

    const options: RequestInit = {
      method: req.method,
      headers,
      body: ["GET", "HEAD"].includes(req.method) ? undefined : JSON.stringify(req.body),
    };

    const response = await fetch(url, options);
    const bodyText = await response.text();
    
    res.status(response.status);
    response.headers.forEach((value, name) => {
      if (name.toLowerCase() !== "transfer-encoding") {
        res.setHeader(name, value);
      }
    });
    res.send(bodyText);
  } catch (error: any) {
    res.status(502).json({
      error: "Bad Gateway",
      detail: `Failed to proxy request to Laravel backend at ${LARAVEL_URL}: ${error.message}`,
      code: "LARAVEL_PROXY_ERROR"
    });
  }
}

// Intercept all API routes and verify that the real Laravel backend is online
app.use(async (req, res, next) => {
  if (req.path.startsWith("/api/")) {
    // 1. Skip proxying for Gemini-related endpoints which must run in Node container
    if (req.path.startsWith("/api/market-opportunity-ai") || req.path.startsWith("/api/supply-season-ai")) {
      return next();
    }

    const status = await checkLaravelStatus();
    if (!status.online) {
      return res.status(500).json({
        error: "Real B2B Database Connection Offline",
        detail: `Strict developer directives: All mock and fake B2B records have been completely deleted. Real-time shipping logs, importer directories, RFQs, and CRM pipelines require an active database connection. 

Error details: ${status.error || "Connection timed out."}

Please ensure your Laravel backend server is running locally and your ngrok tunnel is open and pointing to port 8000.`,
        code: "REAL_DATABASE_OFFLINE"
      });
    }

    // 2. Since Laravel is online, proxy all other API requests to Laravel!
    return proxyToLaravel(req, res);
  }
  next();
});

// Helper to load current state of the database
async function readDB() {
  try {
    const raw = await fs.readFile(DB_PATH, "utf-8");
    return JSON.parse(raw);
  } catch (error) {
    console.error("Failed to read database, falling back to empty structures", error);
    return {
      buyers: [],
      exporters: [],
      rfqs: [],
      crmDeals: [],
      crmActivities: [],
      auditLogs: [],
      scraperStatus: [],
      users: []
    };
  }
}

// Helper to write to database
async function writeDB(data: any) {
  await fs.writeFile(DB_PATH, JSON.stringify(data, null, 2), "utf-8");
}

// Lazy initialization of Gemini client
let aiInstance: any = null;
function getGeminiClient() {
  if (!aiInstance) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY is not defined in system secrets. Please configure it in Settings > Secrets.");
    }
    aiInstance = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiInstance;
}

// --- API ROUTES ---

// 1. Get raw database structure
app.get("/api/data", async (req, res) => {
  try {
    const db = await readDB();
    res.json(db);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// 2. Submit new Exporter profile
app.post("/api/exporters", async (req, res) => {
  try {
    const db = await readDB();
    const newExporter = {
      id: "e-" + Math.random().toString(36).substr(2, 9),
      companyName: req.body.companyName || "Unnamed Exporter",
      country: req.body.country || "Tanzania",
      productsOffered: req.body.productsOffered || [],
      annualCapacityTons: Number(req.body.annualCapacityTons) || 0,
      warehouseLocations: req.body.warehouseLocations || [],
      hasProcessingPlant: !!req.body.hasProcessingPlant,
      certifications: req.body.certifications || [],
      contactPhone: req.body.contactPhone || "",
      contactEmail: req.body.contactEmail || "",
      verificationBadge: false,
      verificationDocuments: req.body.verificationDocuments || [],
      isApprovedByAdmin: false,
      createdAt: new Date().toISOString()
    };

    db.exporters.unshift(newExporter);

    // Audit Log
    db.auditLogs.unshift({
      id: "log-" + Math.random().toString(36).substr(2, 9),
      userEmail: req.body.contactEmail || "unknown@client.com",
      actionPerformed: `Registered exporter profile: ${newExporter.companyName}`,
      targetTable: "exporters",
      timestamp: new Date().toISOString()
    });

    await writeDB(db);
    res.json(newExporter);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// 3. Approve Exporter profile (Admin)
app.post("/api/exporters/approve", async (req, res) => {
  try {
    const { id } = req.body;
    const db = await readDB();
    const exporter = db.exporters.find((e: any) => e.id === id);
    if (!exporter) {
      return res.status(404).json({ error: "Exporter not found" });
    }

    exporter.verificationBadge = true;
    exporter.isApprovedByAdmin = true;

    db.auditLogs.unshift({
      id: "log-" + Math.random().toString(36).substr(2, 9),
      userEmail: "admin@eastafricaagri.com",
      actionPerformed: `Approved verification badge for: ${exporter.companyName}`,
      targetTable: "exporters",
      timestamp: new Date().toISOString()
    });

    await writeDB(db);
    res.json({ success: true, exporter });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// 4. Create CRM Deal
app.post("/api/crm/deal", async (req, res) => {
  try {
    const db = await readDB();
    const newDeal = {
      id: "deal-" + Math.random().toString(36).substr(2, 9),
      buyerId: req.body.buyerId,
      buyerName: req.body.buyerName,
      dealName: req.body.dealName || "New Trade Deal",
      stage: req.body.stage || "new_lead",
      contractValueUsd: Number(req.body.contractValueUsd) || 0,
      commissionRatePercentage: Number(req.body.commissionRatePercentage) || 2.0,
      commissionEarnedUsd: 0, // calculated
      lastInteractionAt: new Date().toISOString(),
      createdAt: new Date().toISOString()
    };
    newDeal.commissionEarnedUsd = newDeal.contractValueUsd * (newDeal.commissionRatePercentage / 100);

    db.crmDeals.unshift(newDeal);

    db.auditLogs.unshift({
      id: "log-" + Math.random().toString(36).substr(2, 9),
      userEmail: "techwarsame@gmail.com",
      actionPerformed: `Logged new trade deal pipeline: ${newDeal.dealName}`,
      targetTable: "crmDeals",
      timestamp: new Date().toISOString()
    });

    await writeDB(db);
    res.json(newDeal);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// 5. Update CRM Deal Stage
app.post("/api/crm/deal/update-stage", async (req, res) => {
  try {
    const { id, stage } = req.body;
    const db = await readDB();
    const deal = db.crmDeals.find((d: any) => d.id === id);
    if (!deal) {
      return res.status(404).json({ error: "Deal not found" });
    }

    const oldStage = deal.stage;
    deal.stage = stage;
    deal.lastInteractionAt = new Date().toISOString();

    db.auditLogs.unshift({
      id: "log-" + Math.random().toString(36).substr(2, 9),
      userEmail: "techwarsame@gmail.com",
      actionPerformed: `Updated CRM Deal [${deal.dealName}] stage from ${oldStage} to ${stage}`,
      targetTable: "crmDeals",
      timestamp: new Date().toISOString()
    });

    await writeDB(db);
    res.json(deal);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// 6. Log CRM activity
app.post("/api/crm/activity", async (req, res) => {
  try {
    const db = await readDB();
    const newActivity = {
      id: "act-" + Math.random().toString(36).substr(2, 9),
      dealId: req.body.dealId,
      activityType: req.body.activityType || "note",
      description: req.body.description || "",
      isCompleted: true,
      createdAt: new Date().toISOString()
    };

    db.crmActivities.unshift(newActivity);

    // Update deal interaction timestamp
    const deal = db.crmDeals.find((d: any) => d.id === req.body.dealId);
    if (deal) {
      deal.lastInteractionAt = new Date().toISOString();
    }

    await writeDB(db);
    res.json(newActivity);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// 7. Market Opportunity AI (Search Grounded Gemini Calls)
app.get("/api/market-opportunity-ai", async (req, res) => {
  try {
    const product = req.query.product || "Avocado";
    const country = req.query.country || "Kenya";

    // Lazy initialization & Key check
    const ai = getGeminiClient();

    const prompt = `
You are an expert trade intelligence analyst specializing in East African agricultural exports.
Perform a strict market opportunity audit for the agricultural export commodity: "${product}" originating from: "${country}".

Provide actual, recent, real-world market intelligence, export trends, average pricing per ton in major global importing hubs (e.g. EU, US, China, GCC), and import regulations/tariffs.
Do not invent any information or buyers. If specific numerical statistics are not available, report "Real data unavailable".

Structure your analytical report in JSON format matching this schema:
{
  "product": "${product}",
  "country": "${country}",
  "currentGlobalPriceRange": "e.g., $1,800 - $2,400 per Ton FOB Mombasa",
  "importTariffsAndBarriers": "Include actual regulatory details like Phytosanitary certificate, GlobalGAP, or customs duty",
  "demandTrend": "Summarize direct demand trends in key markets (e.g., Europe demand grew 15% in Q1 2026)",
  "recommendedActions": [
    "Action 1 for exporters to win market share",
    "Action 2 to comply with standards",
    "Action 3 specifically targeting direct buyers"
  ],
  "analysisParagraph": "Provide a cohesive trade analysis paragraph utilizing the googleSearch tool context."
}

Ensure your response is valid JSON. Do not include any markdown format blocks like \`\`\`json or \`\`\` in the final text. Provide ONLY the raw JSON string.
`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
        responseMimeType: "application/json"
      }
    });

    const reportText = response.text || "{}";
    let reportObj = {};
    try {
      reportObj = JSON.parse(reportText);
    } catch {
      reportObj = { raw: reportText };
    }

    // Extract grounding URLs/citations for actual search integrity
    const groundingMetadata = response.candidates?.[0]?.groundingMetadata;
    const sources = groundingMetadata?.groundingChunks?.map((chunk: any) => ({
      title: chunk.web?.title || "Search Grounding Source",
      url: chunk.web?.uri || ""
    })).filter((s: any) => s.url) || [];

    res.json({
      report: reportObj,
      sources
    });
  } catch (err: any) {
    console.error("Gemini Market Intelligence Error:", err);
    res.status(500).json({ error: err.message || "Failed to contact Gemini trade intelligence services." });
  }
});

// 8. Supply Season Intelligence AI (Search Grounded Weather Analysis)
app.get("/api/supply-season-ai", async (req, res) => {
  try {
    const product = req.query.product || "Coffee";
    const country = req.query.country || "Ethiopia";

    const ai = getGeminiClient();

    const prompt = `
You are an expert agrometeorological data analyst specializing in East African crop monitoring.
Analyze the current weather and expected supply months for the crop: "${product}" in "${country}".
Perform a real-time web search targeting meteorological agencies, rainfall patterns (e.g. CHIRPS, NASA POWER), and harvest announcements.

Output a structured JSON object reflecting recent real-world agricultural facts.
Do not use fake information. If you cannot find active data, specify "Real weather data unavailable for the selected subregion".

Structure:
{
  "crop": "${product}",
  "country": "${country}",
  "harvestPeriods": "e.g., November to February (Main crop), June to August (Fly crop)",
  "currentSoilMoistureAndRainfallStatus": "Explain physical rainfall and temperature patterns using recent web context",
  "expectedSupplyMonths": "e.g., Nov, Dec, Jan, Feb",
  "lowSupplyRiskStatus": "e.g., Minimal risk, normal yields projected",
  "cropHealthAnalysis": "Explain current vegetation and growth patterns, highlighting price swings if any due to weather anomalies."
}

Ensure your response is valid JSON. Do not include markdown format blocks like \`\`\`json in the text. Return only raw JSON.
`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
        responseMimeType: "application/json"
      }
    });

    const reportText = response.text || "{}";
    let reportObj = {};
    try {
      reportObj = JSON.parse(reportText);
    } catch {
      reportObj = { raw: reportText };
    }

    const groundingMetadata = response.candidates?.[0]?.groundingMetadata;
    const sources = groundingMetadata?.groundingChunks?.map((chunk: any) => ({
      title: chunk.web?.title || "Agro-Meteorological Source",
      url: chunk.web?.uri || ""
    })).filter((s: any) => s.url) || [];

    res.json({
      report: reportObj,
      sources
    });
  } catch (err: any) {
    console.error("Gemini Supply Season Error:", err);
    res.status(500).json({ error: err.message || "Failed to contact Gemini agrometeorology service." });
  }
});

// --- VITE MIDDLEWARE SETUP ---
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
