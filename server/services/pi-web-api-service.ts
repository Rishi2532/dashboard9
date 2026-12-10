import axios from 'axios';
import https from 'https';
import { format, subDays } from 'date-fns';

// PI Web API Configuration
const PI_BASE_URL = process.env.PI_WEB_API_URL || 'https://192.168.1.6/piwebapi';
const PI_USERNAME = process.env.PI_WEB_API_USERNAME || '.\\piadmin';
const PI_PASSWORD = process.env.PI_WEB_API_PASSWORD || 'JJM@123';

// Setup axios instance to ignore self-signed certificates and handle basic auth
const piClient = axios.create({
  baseURL: PI_BASE_URL,
  auth: {
    username: PI_USERNAME,
    password: PI_PASSWORD,
  },
  httpsAgent: new https.Agent({
    rejectUnauthorized: false, 
    keepAlive: true, 
    maxSockets: 50, 
    maxFreeSockets: 10 
  }),
});

export async function fetchWithRetry(url: string, retries = 3): Promise<any> {
  for (let i = 0; i < retries; i++) {
    try {
      return await piClient.get(url, { timeout: 30000 });
    } catch (error: any) {
      if (error.response && error.response.status === 501) throw error;
      if (i === retries - 1) throw error;
      console.warn(`PI API request to ${url.split('?')[0]} failed (${error.code || error.message}). Retrying in ${2000 * (i + 1)}ms...`);
      await new Promise(res => setTimeout(res, 2000 * (i + 1)));
    }
  }
}

export interface PIElement {
  WebId: string;
  Name: string;
  Path: string;
  TemplateName?: string;
  HasChildren: boolean;
}

/**
 * Helper to extract hierarchy from a PI Path
 * Path example: \\DemoAF\JJM\JJM\Maharashtra\Region-Amravati\Circle-Akola\Division-Akola\Sub Division-Akola\Block-Akola\Scheme-20027951 - Khambora...\Akhatwada\Existing 0.20 LL ESR
 */
export function extractHierarchyFromPath(path: string) {
  const parts = path.split('\\');
  // parts[0] = "", parts[1] = "", parts[2] = "DemoAF" (server)
  // parts[3] = "JJM" (database)
  // parts[4] = "JJM" (root element)
  // parts[5] = "Maharashtra" (state)
  
  const extractValue = (part: string) => {
    if (!part) return '';
    const dashIndex = part.indexOf('-');
    return dashIndex > -1 ? part.substring(dashIndex + 1).trim() : part.trim();
  };

  const schemePart = parts[11] || '';
  const schemeMatch = schemePart.match(/Scheme-(.*?)\s*-\s*(.*)/);
  const schemeId = schemeMatch ? schemeMatch[1].trim() : '';
  const schemeName = schemeMatch ? schemeMatch[2].trim() : schemePart;

  return {
    region: extractValue(parts[6]),
    circle: extractValue(parts[7]),
    division: extractValue(parts[8]),
    sub_division: extractValue(parts[9]),
    block: extractValue(parts[10] || ''), 
    scheme_id: schemeId,
    scheme_name: schemeName,
    village_name: parts[12] ? parts[12].trim() : '',
    esr_name: parts[13] ? parts[13].trim() : '',
  };
}

/**
 * Wait function for delaying requests
 */


/**
 * Crawls the PI AF Hierarchy starting from a given path (e.g., \\DemoAF\JJM\JJM\Maharashtra)
 * Finds all elements matching the given template name.
 */
import fs from 'fs';
import path from 'path';

let cachedESRs: PIElement[] | null = null;
let lastESRCacheTime = 0;
const ESR_CACHE_TTL = 1000 * 60 * 60 * 12; // 12 hours
const ESR_CACHE_FILE = path.join(process.cwd(), 'server', 'cached_esrs.json');

export async function getAllESRs(rootPath: string = '\\\\DemoAF\\JJM\\JJM\\Maharashtra'): Promise<PIElement[]> {
  const now = Date.now();
  if (cachedESRs && (now - lastESRCacheTime < ESR_CACHE_TTL)) {
    console.log("Using cached ESR list...");
    return cachedESRs;
  }

  // Check disk cache first (only if within TTL) to avoid unnecessary network calls
  if (fs.existsSync(ESR_CACHE_FILE)) {
    try {
      const stats = fs.statSync(ESR_CACHE_FILE);
      if (now - stats.mtimeMs < ESR_CACHE_TTL) {
        const raw = fs.readFileSync(ESR_CACHE_FILE, 'utf-8');
        const data = JSON.parse(raw);
        if (Array.isArray(data) && data.length > 0) {
          cachedESRs = data;
          lastESRCacheTime = stats.mtimeMs;
          console.log(`✅ Loaded ${cachedESRs.length} ESRs from fresh disk cache (${ESR_CACHE_FILE})`);
          return cachedESRs;
        }
      } else {
        console.log(`Disk cache (${ESR_CACHE_FILE}) expired; refreshing ESR list from PI AF...`);
      }
    } catch (e: any) {
      console.warn("Could not read disk cache for ESRs:", e.message);
    }
  }

  console.log(`Starting crawl for ESRs at path: ${rootPath}...`);
  try {
    const targetTemplates = [
      'MJP Reservoir Level - Active',
      'MJP Reservoir MBR FL & CL -  Level - Active',
      'MJP Reservoir MBR -  Level - Active'
    ];
    const esrs = await findElementsByTemplate(rootPath, targetTemplates);
    cachedESRs = esrs;
    lastESRCacheTime = now;
    try {
      fs.writeFileSync(ESR_CACHE_FILE, JSON.stringify(esrs));
      console.log(`💾 Saved ${esrs.length} ESRs to disk cache (${ESR_CACHE_FILE})`);
    } catch (writeErr: any) {
      console.warn("Failed to write ESR cache to disk:", writeErr.message);
    }
    return esrs;
  } catch (error) {
    console.error("Error fetching all ESRs:", error);
    if (cachedESRs) return cachedESRs;
    return [];
  }
}

export async function findElementsByTemplate(startPath: string, targetTemplates: string | string[]): Promise<PIElement[]> {
  const templates = Array.isArray(targetTemplates) ? targetTemplates : [targetTemplates];
  const results: PIElement[] = [];

  // Get initial element
  try {
    const rootRes = await fetchWithRetry(`/elements?path=${encodeURIComponent(startPath)}`);
    const rootWebId = rootRes.data.WebId;

    // Use PI Web API searchFullHierarchy for fast server-side template lookup
    try {
      const PAGE_SIZE = 10000;
      for (const template of templates) {
        let startIndex = 0;
        while (true) {
          const res = await fetchWithRetry(
            `/elements/${rootWebId}/elements?searchFullHierarchy=true&templateName=${encodeURIComponent(template)}&startIndex=${startIndex}&maxCount=${PAGE_SIZE}&selectedFields=Items.WebId;Items.Name;Items.Path;Items.TemplateName;Items.HasChildren`
          );
          const items: PIElement[] = res.data.Items || [];
          results.push(...items);
          if (items.length < PAGE_SIZE) break;
          startIndex += PAGE_SIZE;
        }
      }
      return results;
    } catch (searchErr: any) {
      console.warn(`searchFullHierarchy failed (${searchErr.message}), falling back to recursive crawl...`);
      results.length = 0;
      await traverseElement(rootRes.data, templates, results);
      return results;
    }
  } catch (error) {
    console.error('Error starting PI hierarchy crawl:', error);
    throw error;
  }
}

async function traverseElement(element: PIElement, targetTemplates: string[], results: PIElement[]) {
  if (element.TemplateName && targetTemplates.includes(element.TemplateName)) {
    results.push(element);
  }

  if (element.HasChildren) {
    try {
      // Get children
      const childrenRes = await fetchWithRetry(`/elements/${element.WebId}/elements?maxCount=100000`);
      const children: PIElement[] = childrenRes.data.Items || [];
      
      // Process children concurrently in batches to accelerate discovery
      const BATCH_SIZE = 8;
      for (let i = 0; i < children.length; i += BATCH_SIZE) {
        const batch = children.slice(i, i + BATCH_SIZE);
        await Promise.all(batch.map((child) => traverseElement(child, targetTemplates, results)));
      }
    } catch (error) {
      console.error(`Error traversing element ${element.Name}:`, error);
    }
  }
}



/**
 * Gets historical interpolated data for an attribute over the last N days.
 */
const delay = (ms: number) => new Promise(res => setTimeout(res, ms));
export async function getAttributeInterpolatedData(elementWebId: string, attributeName: string, days: number = 7) {
  try {
    // First find the attribute WebId by name
    const attrsRes = await fetchWithRetry(`/elements/${elementWebId}/attributes?nameFilter=${encodeURIComponent(attributeName)}`);
    const items = attrsRes.data.Items;
    if (!items || items.length === 0) {
      return null;
    }
    
    const attrWebId = items[0].WebId;
    
    // Get interpolated data for the last 7 days, 1 value per day
    // PI Web API format: startTime=*-7d, endTime=*, interval=1d
    const dataRes = await fetchWithRetry(`/streams/${attrWebId}/interpolated?startTime=*-${days}d&endTime=*&interval=1d`);
    
    return dataRes.data.Items || [];
  } catch (error) {
    console.error(`Error fetching interpolated data for ${attributeName}:`, error);
    return null;
  }
}

/**
 * Gets historical summary data for an attribute over the last N days.
 * summaryType can be Maximum, Minimum, Average, etc.
 */
export async function getAttributeSummaryData(elementWebId: string, attributeName: string, days: number = 7, summaryType: string = 'Maximum') {
  try {
    // First find the attribute WebId by name
    const attrsRes = await fetchWithRetry(`/elements/${elementWebId}/attributes?nameFilter=${encodeURIComponent(attributeName)}`);
    const items = attrsRes.data.Items;
    if (!items || items.length === 0) {
      return null;
    }
    
    const attrWebId = items[0].WebId;
    
    // Explicitly format dynamic dates, e.g. "2026-06-05" and "2026-06-12"
    const today = new Date();
    const stTime = format(subDays(today, days), 'yyyy-MM-dd');
    const edTime = format(today, 'yyyy-MM-dd');

    const dataRes = await fetchWithRetry(`/streams/${attrWebId}/summary?startTime=${stTime}&endTime=${edTime}&summaryType=${summaryType}&summaryDuration=1d`);
    
    return dataRes.data.Items || [];
  } catch (error) {
    console.error(`Error fetching summary data for ${attributeName}:`, error);
    return null;
  }
}

/**
 * Fetches exactly the recorded events in the specified time range.
 * This prevents carrying over previous values (step interpolation) for days that have no new data.
 */
export async function getAttributeRecordedData(
  webId: string,
  attributeName: string,
  startTime: string = 't-7d',
  endTime: string = 't%2B1d'
) {
  try {
    const searchRes = await fetchWithRetry(
      `/elements/${webId}/attributes?nameFilter=${encodeURIComponent(attributeName)}`
    );
    const items = searchRes.data.Items;
    if (!items || items.length === 0) {
      return null;
    }
    
    const attrWebId = items[0].WebId;
    const dataRes = await fetchWithRetry(`/streams/${attrWebId}/recorded?startTime=${startTime}&endTime=${endTime}`);
    
    return dataRes.data.Items || [];
  } catch (error) {
    console.error(`Error fetching recorded data for ${attributeName}:`, error);
    return null;
  }
}



/**
 * Gets a specific attribute's current value by Element WebId
 */
export async function getAttributeValue(elementWebId: string, attributeName: string) {
  try {
    const attrsRes = await fetchWithRetry(`/elements/${elementWebId}/attributes?nameFilter=${encodeURIComponent(attributeName)}`);
    const items = attrsRes.data.Items;
    if (!items || items.length === 0) {
      return null;
    }
    
    const valueLink = items[0].Links.Value;
    const dataRes = await fetchWithRetry(valueLink);
    return dataRes.data.Value;
  } catch (error) {
    console.error(`Error fetching value for ${attributeName}:`, error);
    return null;
  }
}

/**
 * Gets a specific attribute's current full data (including Timestamp) by Element WebId
 */
export async function getAttributeData(elementWebId: string, attributeName: string) {
  try {
    const attrsRes = await fetchWithRetry(`/elements/${elementWebId}/attributes?nameFilter=${encodeURIComponent(attributeName)}`);
    const items = attrsRes.data.Items;
    if (!items || items.length === 0) {
      return null;
    }
    
    const valueLink = items[0].Links.Value;
    const dataRes = await fetchWithRetry(valueLink);
    return dataRes.data;
  } catch (error) {
    console.error(`Error fetching data for ${attributeName}:`, error);
    return null;
  }
}

