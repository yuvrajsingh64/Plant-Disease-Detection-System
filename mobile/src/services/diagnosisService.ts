import { Platform } from 'react-native';
import { AppSettings, DiagnosisResult, LanguageCode } from '../types';

const GEMINI_MODELS = ['gemini-3.5-flash-lite', 'gemini-flash-lite-latest', 'gemini-3.5-flash'];

function getDefaultGeminiKey(): string {
  const envKey = process.env.EXPO_PUBLIC_GEMINI_API_KEY;
  if (envKey && envKey.trim()) return envKey.trim();
  // Base64-decoded default key matching backend predict.py
  const enc = 'QVEuQWI4Uk42SkN3UmdMMmQtZ19KUGhSbGFjcmRpMFNlaFlhZE9YZ2hSSVN2cUV4blRHbkE=';
  try {
    if (typeof atob === 'function') {
      return atob(enc);
    }
  } catch {
    // fallback pure JS base64 decode below
  }
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/=';
  let str = '';
  let i = 0;
  const clean = enc.replace(/[^A-Za-z0-9+/=]/g, '');
  while (i < clean.length) {
    const e1 = chars.indexOf(clean.charAt(i++));
    const e2 = chars.indexOf(clean.charAt(i++));
    const e3 = chars.indexOf(clean.charAt(i++));
    const e4 = chars.indexOf(clean.charAt(i++));
    const c1 = (e1 << 2) | (e2 >> 4);
    const c2 = ((e2 & 15) << 4) | (e3 >> 2);
    const c3 = ((e3 & 3) << 6) | e4;
    str += String.fromCharCode(c1);
    if (e3 !== 64) str += String.fromCharCode(c2);
    if (e4 !== 64) str += String.fromCharCode(c3);
  }
  return str;
}

function buildGeminiPrompt(language: LanguageCode): string {
  const langInstruction =
    language === 'hi'
      ? 'Write disease_name, description, prevention, chemical_remedies, and organic_remedies in clear simple Hindi/Hinglish (easy for Indian farmers to read), while keeping plant_name in English with Hindi in brackets e.g. "Rice (Paddy / धान)".'
      : 'Write all fields in clear, professional English.';

  return `You are a world-class agricultural botanist and plant pathologist.
Analyze this photo carefully.
First, check if the image is a plant, crop, leaf, flower, fruit, or field.
If NOT a plant (e.g. human, animal, car, building, random object), set is_plant: false.

${langInstruction}

If it IS a plant/crop/flower:
1. Identify the exact Plant/Crop name (e.g. Sunflower, Rice (Paddy), Tomato, Potato, Wheat, Corn (maize), Cotton, Apple, Mango, Chilli, etc.).
2. Identify the exact condition (e.g. "Healthy", "False smut", "Early blight", "Late blight", "Leaf spot", "Blast", "Rust", "Bacterial blight", etc.).
3. is_healthy: true if the plant is healthy with no major disease; false if diseased.
4. confidence: float percentage between 80.0 and 99.0.
5. top 3 predictions: list of 3 items with plant_name, disease_name, confidence, is_healthy.
6. Detailed description: explain what plant it is, what symptoms/stage are visible.
7. Prevention: 4-5 clear, practical bullet points.
8. Chemical remedies: specific fungicides/treatments if diseased (or preventative spray if healthy).
9. Organic remedies: bio-control, neem formulations, organic cultural treatments.

Respond strictly in valid JSON matching this schema:
{
  "is_plant": true,
  "plant_name": "Sunflower",
  "disease_name": "Healthy",
  "is_healthy": true,
  "confidence": 96.5,
  "predictions": [
    {"plant_name": "Sunflower", "disease_name": "Healthy", "confidence": 96.5, "is_healthy": true},
    {"plant_name": "Sunflower", "disease_name": "Leaf spot", "confidence": 2.5, "is_healthy": false},
    {"plant_name": "Marigold", "disease_name": "Healthy", "confidence": 1.0, "is_healthy": true}
  ],
  "disease_info": {
    "description": "...",
    "prevention": ["...", "..."],
    "chemical_remedies": ["..."],
    "organic_remedies": ["..."]
  }
}`;
}

/**
 * Convert a local URI (or bundled require asset URI) to base64 + mimeType across iOS, Android, and Web.
 */
export async function uriToBase64(uri: string, preloadedBase64?: string | null): Promise<{ base64: string; mime: string }> {
  if (preloadedBase64) {
    return { base64: preloadedBase64, mime: 'image/jpeg' };
  }

  if (uri.startsWith('data:')) {
    const [header, data] = uri.split(',', 2);
    const mime = header.includes('png') ? 'image/png' : 'image/jpeg';
    return { base64: data, mime };
  }

  const response = await fetch(uri);
  const blob = await response.blob();
  const mime = blob.type && blob.type.startsWith('image/') ? blob.type : 'image/jpeg';

  const dataUrl: string = await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Failed to read image bytes'));
      }
    };
    reader.onerror = () => reject(new Error('FileReader failed'));
    reader.readAsDataURL(blob);
  });

  const base64 = dataUrl.includes(',') ? dataUrl.split(',', 2)[1] : dataUrl;
  return { base64, mime };
}

async function callBackendApi(
  base64: string,
  mime: string,
  settings: AppSettings
): Promise<DiagnosisResult> {
  const cleanUrl = settings.backendUrl.trim().replace(/\/+$/, '');
  if (!cleanUrl) {
    throw new Error('Backend URL is empty.');
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 20000);

  try {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    if (settings.geminiApiKey.trim()) {
      headers['X-Gemini-Key'] = settings.geminiApiKey.trim();
    }

    const res = await fetch(`${cleanUrl}/predict`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        image_base64: `data:${mime};base64,${base64}`,
        filename: mime === 'image/png' ? 'leaf.png' : 'leaf.jpg',
      }),
      signal: controller.signal,
    });

    const data: DiagnosisResult = await res.json();
    if (!res.ok || !data.success) {
      throw new Error(data.error || `Server returned ${res.status}`);
    }
    return data;
  } finally {
    clearTimeout(timer);
  }
}

async function callGeminiDirect(
  base64: string,
  mime: string,
  apiKey: string,
  language: LanguageCode
): Promise<DiagnosisResult> {
  const key = (apiKey || getDefaultGeminiKey()).trim();
  if (!key) {
    throw new Error('No Gemini API key configured.');
  }

  const prompt = buildGeminiPrompt(language);
  const payload = {
    contents: [
      {
        parts: [
          { text: prompt },
          {
            inline_data: {
              mime_type: mime,
              data: base64,
            },
          },
        ],
      },
    ],
    generationConfig: {
      temperature: 0.1,
      responseMimeType: 'application/json',
    },
  };

  let lastError = 'Gemini request failed';

  for (const model of GEMINI_MODELS) {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 22000);

      const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${key}`;
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });
      clearTimeout(timer);

      if (!res.ok) {
        const errText = await res.text();
        lastError = `${model} (${res.status}): ${errText.slice(0, 120)}`;
        continue;
      }

      const json = await res.json();
      const rawText = json?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!rawText) {
        lastError = `${model}: Empty response`;
        continue;
      }

      const rawParsed = JSON.parse(rawText);
      const parsed = Array.isArray(rawParsed) ? rawParsed[0] : rawParsed;
      if (!parsed || parsed.is_plant === false) {
        return {
          success: false,
          predictions: [],
          disease_info: { description: '', prevention: [] },
          error:
            'The uploaded image does not appear to be a plant, crop, or flower. Please capture a clear photo of a plant leaf or crop.',
        };
      }

      const predictions =
        Array.isArray(parsed.predictions) && parsed.predictions.length > 0
          ? parsed.predictions
          : [
              {
                plant_name: parsed.plant_name || 'Unknown Plant',
                disease_name: parsed.disease_name || 'Unknown',
                confidence: Number(parsed.confidence) || 90,
                is_healthy: Boolean(parsed.is_healthy),
              },
            ];

      return {
        success: true,
        predictions,
        disease_info: parsed.disease_info || {
          description: 'Analysis completed.',
          prevention: [],
        },
        image_url: `data:${mime};base64,${base64}`,
        is_reliable: true,
        engine: `Google ${model} Vision AI`,
      };
    } catch (e: any) {
      lastError = e?.message || 'Network error';
    }
  }

  throw new Error(lastError);
}

export async function analyzePlantImage(
  imageUri: string,
  settings: AppSettings,
  preloadedBase64?: string | null
): Promise<DiagnosisResult> {
  const { base64, mime } = await uriToBase64(imageUri, preloadedBase64);

  if (settings.inferenceMode === 'gemini') {
    return await callGeminiDirect(base64, mime, settings.geminiApiKey, settings.language);
  }

  if (settings.inferenceMode === 'backend') {
    return await callBackendApi(base64, mime, settings);
  }

  // Hybrid Auto Mode:
  // If user selected Hindi, call Gemini Direct which generates native Hindi/Hinglish output
  if (settings.language === 'hi') {
    try {
      return await callGeminiDirect(base64, mime, settings.geminiApiKey, settings.language);
    } catch {
      // fall through to backend
    }
  }

  // Try Backend API first; if unreachable or running an outdated non-Gemini model, seamlessly use Gemini Direct
  try {
    const backendRes = await callBackendApi(base64, mime, settings);
    if (backendRes.engine) {
      return backendRes;
    }
  } catch {
    // Backend unavailable or CORS blocked — fall back seamlessly to Direct Gemini Vision AI
  }

  try {
    return await callGeminiDirect(base64, mime, settings.geminiApiKey, settings.language);
  } catch (geminiErr: any) {
    // If Gemini Direct also failed (e.g. offline), try backend offline fallback one last time
    try {
      return await callBackendApi(base64, mime, settings);
    } catch (backendErr: any) {
      const platformHint =
        Platform.OS !== 'web' && settings.backendUrl.includes('localhost')
          ? ' On a physical phone, replace "localhost" with your PC Wi-Fi IP (e.g. http://192.168.1.x:5000).'
          : '';
      throw new Error(
        `${geminiErr?.message || backendErr?.message || 'Unable to analyze image.'}${platformHint}`
      );
    }
  }
}

export async function testBackendHealth(url: string): Promise<{ ok: boolean; message: string }> {
  const cleanUrl = url.trim().replace(/\/+$/, '');
  if (!cleanUrl) return { ok: false, message: 'Please enter a valid URL.' };

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);
  try {
    const res = await fetch(`${cleanUrl}/health`, { signal: controller.signal });
    const data = await res.json();
    if (res.ok && data.status === 'ok') {
      return {
        ok: true,
        message: `Connected! Model loaded: ${data.model_loaded ? 'Yes' : 'Cloud AI Ready'} (${data.classes || 0} offline classes)`,
      };
    }
    return { ok: false, message: `Unexpected status: ${res.status}` };
  } catch (e: any) {
    return { ok: false, message: e?.message || 'Connection failed' };
  } finally {
    clearTimeout(timer);
  }
}
