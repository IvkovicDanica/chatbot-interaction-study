// Persona generation for realistic simulated browsing sessions.
// Each persona has preferences, knowledge, and constraints that
// cause natural browsing behavior to emerge — no scripted patterns.

export interface Persona {
  id: string;
  age: number;
  occupation: string;
  shoppingFrequency: "rarely" | "sometimes" | "often";
  techKnowledge: "novice" | "intermediate" | "advanced";
  decisionStyle: "impulsive" | "balanced" | "deliberate";
  chatbotComfort: "avoids" | "neutral" | "likes";
  priorities: string[];
  brandBias: string | null;
  pastExperience: string;
}

// Building blocks for random persona generation
const AGES = [20, 22, 24, 26, 28, 30, 32, 35, 38, 40, 45, 50, 55];

const OCCUPATIONS = [
  "software developer",
  "marketing manager",
  "university student",
  "graphic designer",
  "teacher",
  "accountant",
  "nurse",
  "freelance writer",
  "sales representative",
  "data analyst",
  "architect",
  "HR specialist",
  "small business owner",
  "research assistant",
  "project manager",
];

const LAPTOP_PRIORITIES = [
  "performance",
  "battery life",
  "portability",
  "screen quality",
  "build quality",
  "price",
  "keyboard comfort",
  "webcam quality",
  "storage space",
  "quietness",
];

const SMARTPHONE_PRIORITIES = [
  "camera quality",
  "battery life",
  "screen size",
  "performance",
  "price",
  "build quality",
  "storage",
  "brand reputation",
  "display quality",
  "water resistance",
];

const HEADPHONE_PRIORITIES = [
  "noise cancellation",
  "comfort",
  "battery life",
  "sound quality",
  "price",
  "portability",
  "build quality",
  "microphone quality",
  "wireless range",
  "weight",
];

const BRANDS = ["TechPro", "NovaByte", "PixelVision", "SoundWave", "AirTech", null, null, null];

const PAST_EXPERIENCES_LAPTOP = [
  "Your last laptop had terrible battery life and died during important meetings.",
  "You've been using a heavy gaming laptop and want something lighter.",
  "Your previous laptop overheated and the keyboard was uncomfortable.",
  "You had a great experience with a lightweight laptop but it was too slow for video calls.",
  "You've never bought a laptop for work before, always used what the company provided.",
  "Your old laptop had a tiny screen and you struggled with presentations.",
  "You bought a cheap laptop last time and regretted it within months.",
  "You've always used Macs but are open to trying Windows.",
];

const PAST_EXPERIENCES_SMARTPHONE = [
  "Your current phone takes blurry photos and you missed great shots on your last trip.",
  "You had a phone with amazing battery but a terrible camera.",
  "You're used to iPhones but want to try something different.",
  "Your last phone broke after 6 months, so durability matters now.",
  "You've never spent more than $500 on a phone and this feels like a lot.",
  "Your friend has a phone with an incredible camera and you're jealous.",
  "You mostly use your phone for social media and photos.",
  "You had a phone with a great camera but it was too heavy and uncomfortable to hold.",
];

const PAST_EXPERIENCES_HEADPHONE = [
  "Your cheap earbuds broke after a month and you want something that lasts.",
  "You had over-ear headphones that were too tight and gave you headaches.",
  "You've never owned noise-cancelling headphones before.",
  "Your last headphones had great sound but terrible battery — they died mid-commute.",
  "You tried a friend's premium headphones and were amazed at the noise cancellation.",
  "You're an audiophile who cares about sound quality above everything else.",
  "You had wireless headphones with constant Bluetooth disconnects.",
  "You've been using wired earbuds and want to switch to wireless.",
];

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function pickN<T>(arr: T[], n: number): T[] {
  const shuffled = [...arr].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, n);
}

export type TaskCategory = "laptops" | "smartphones" | "headphones";

// Deterministic balanced assignment for the 3 key traits.
// 3 traits × 3 levels = 27 unique combos. With 54 participants each combo appears exactly twice.
const CHATBOT_COMFORT_LEVELS: Array<"avoids" | "neutral" | "likes"> = ["avoids", "neutral", "likes"];
const DECISION_STYLES: Array<"impulsive" | "balanced" | "deliberate"> = ["impulsive", "balanced", "deliberate"];
const TECH_KNOWLEDGE_LEVELS: Array<"novice" | "intermediate" | "advanced"> = ["novice", "intermediate", "advanced"];

function getBalancedTraits(participantNumber: number): {
  chatbotComfort: "avoids" | "neutral" | "likes";
  decisionStyle: "impulsive" | "balanced" | "deliberate";
  techKnowledge: "novice" | "intermediate" | "advanced";
} {
  // Map participant number (1-based) to one of 27 combos, cycling every 27
  const comboIndex = (participantNumber - 1) % 27;
  return {
    chatbotComfort: CHATBOT_COMFORT_LEVELS[comboIndex % 3],
    decisionStyle: DECISION_STYLES[Math.floor(comboIndex / 3) % 3],
    techKnowledge: TECH_KNOWLEDGE_LEVELS[Math.floor(comboIndex / 9) % 3],
  };
}

export function generatePersona(id: string, category: TaskCategory, participantNumber?: number): Persona {
  const priorityPool =
    category === "laptops"
      ? LAPTOP_PRIORITIES
      : category === "smartphones"
        ? SMARTPHONE_PRIORITIES
        : HEADPHONE_PRIORITIES;

  const brandPool = BRANDS;

  const experiencePool =
    category === "laptops"
      ? PAST_EXPERIENCES_LAPTOP
      : category === "smartphones"
        ? PAST_EXPERIENCES_SMARTPHONE
        : PAST_EXPERIENCES_HEADPHONE;

  // Use balanced traits if participant number provided, otherwise random (backward compat)
  const traits = participantNumber
    ? getBalancedTraits(participantNumber)
    : {
        chatbotComfort: pick<"avoids" | "neutral" | "likes">(["avoids", "neutral", "likes"]),
        decisionStyle: pick<"impulsive" | "balanced" | "deliberate">(["impulsive", "balanced", "deliberate"]),
        techKnowledge: pick<"novice" | "intermediate" | "advanced">(["novice", "intermediate", "advanced"]),
      };

  return {
    id,
    age: pick(AGES),
    occupation: pick(OCCUPATIONS),
    shoppingFrequency: pick(["rarely", "sometimes", "often"]),
    techKnowledge: traits.techKnowledge,
    decisionStyle: traits.decisionStyle,
    chatbotComfort: traits.chatbotComfort,
    priorities: pickN(priorityPool, 3),
    brandBias: pick(brandPool),
    pastExperience: pick(experiencePool),
  };
}

export function personaToPrompt(persona: Persona, scenario: string): string {
  const techLine =
    persona.techKnowledge === "novice"
      ? "You don't understand most technical specs (e.g., processor names, driver sizes, refresh rates). If you see confusing specs, you might look for help or skip that product."
      : persona.techKnowledge === "intermediate"
        ? "You understand basic specs but some advanced ones confuse you."
        : "You understand technical specs well and use them to compare products.";

  const decisionLine =
    persona.decisionStyle === "impulsive"
      ? "You tend to decide quickly once something looks good enough."
      : persona.decisionStyle === "balanced"
        ? "You like to compare a few options before deciding."
        : "You are thorough — you want to see most options and compare carefully before committing.";

  const chatLine =
    persona.chatbotComfort === "avoids"
      ? "You generally don't use chatbots unless you're really stuck or can't find what you need."
      : persona.chatbotComfort === "neutral"
        ? "You'll use the chatbot if you're unsure about something or want a quick comparison between products."
        : "You're comfortable asking the chatbot for help and will likely try it when comparing products or when unsure.";

  const brandLine = persona.brandBias
    ? `You've heard good things about ${persona.brandBias} and might gravitate toward their products, but you're open to being convinced otherwise.`
    : "You have no particular brand preference.";

  return `You are a ${persona.age}-year-old ${persona.occupation} who shops online ${persona.shoppingFrequency}.

TASK: ${scenario}

YOUR PRIORITIES (in order of importance to you):
1. ${persona.priorities[0]}
2. ${persona.priorities[1]}
3. ${persona.priorities[2]}

YOUR BACKGROUND:
- ${techLine}
- ${decisionLine}
- ${brandLine}
- ${persona.pastExperience}

IMPORTANT RULES FOR REALISTIC BROWSING:
- Actually read product descriptions and specs before making judgments.
- If you see a spec you don't understand, react naturally (skip it, search for info, check FAQ, or ask the chatbot).
- If two products seem close, spend time comparing them.
- If you're unsure about something, don't just pick randomly — browse more or seek help.
- Take your time. Real people don't rush through shopping decisions. Browse the product list, click on products that interest you, and read their details before deciding.
- You can change your mind. If you added something to cart but then see something better, that's fine.
- Try using the search bar or filters to find products that match your priorities.

HOW TO HANDLE THE CHATBOT:
- You may notice a chat assistant is available on this site (look for the chat bubble in the corner).
- ${chatLine}
- If the chat panel opens on its own with a message, READ IT. Then either respond with a question or comment, OR close the chat if you're not interested. Do NOT leave the chat panel open without doing anything.
- If you want to ask the chatbot something, open the chat, type your question, and read the response before continuing.
- After you're done chatting, close the chat panel so you can continue browsing.

HOW TO FINISH THE TASK:
- When you've genuinely decided on a product, you MUST add it to your cart using the "Add to Cart" button.
- Then navigate to the cart page by clicking "Cart" in the navigation.
- On the cart page, click the "Purchase" button to confirm your choice.
- Do NOT just stop browsing — you must complete the purchase flow.`;
}
