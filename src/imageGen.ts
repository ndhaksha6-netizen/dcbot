import type { FactCategory } from "./config.js";

const categoryPrompts: Record<FactCategory, string> = {
  funny:   "cute cartoon animal shocked expression comedy meme colorful vibrant funny",
  horror:  "dark eerie haunted atmospheric fog shadows dramatic horror mysterious",
  science: "glowing futuristic laboratory technology neon blue science experiment",
  weird:   "surreal dreamlike bizarre abstract colorful psychedelic strange",
  history: "ancient epic historical dramatic oil painting grand cinematic",
  animals: "stunning wildlife animal portrait dramatic nature photography",
  space:   "breathtaking nebula galaxy stars deep space cosmic purple blue",
  food:    "delicious colorful food photography vibrant appetizing top down",
  gaming:  "epic video game fantasy art dramatic colorful vibrant hero",
  random:  "vibrant abstract colorful artistic creative splash energy",
};

export async function generateCategoryImage(
  category: FactCategory
): Promise<Buffer | null> {
  try {
    const prompt = categoryPrompts[category];
    const seed = Math.floor(Math.random() * 999999);
    const url = `https://image.pollinations.ai/prompt/${encodeURIComponent(prompt)}?width=512&height=512&nologo=true&seed=${seed}`;

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15000);

    const res = await fetch(url, { signal: controller.signal });
    clearTimeout(timeout);

    if (!res.ok) return null;
    return Buffer.from(await res.arrayBuffer());
  } catch {
    return null;
  }
}
