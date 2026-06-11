import Constants from 'expo-constants';

export type ChatRole = 'user' | 'assistant';

export interface ChatTurn {
  role: ChatRole;
  content: string;
}

export interface GenerateReplyParams {
  userMessage: string;
  therapistName: string;
  therapistSpecialization: string;
  history: ChatTurn[];
}

const CRISIS_PATTERNS =
  /\b(suicide|suicidal|kill myself|end my life|want to die|self[- ]?harm|hurt myself|don't want to live|dont want to live)\b/i;

const XAI_API_URL = 'https://api.x.ai/v1/chat/completions';
const XAI_MODEL = 'grok-3-mini';

type AiProvider = 'xai' | 'openai';

function readKey(envName: string, extraName: keyof ExtraConfig): string | undefined {
  const fromEnv = process.env[envName]?.trim();
  const extra = Constants.expoConfig?.extra as ExtraConfig | undefined;
  const fromExtra = extra?.[extraName]?.trim();
  return fromEnv || fromExtra || undefined;
}

type ExtraConfig = {
  xaiApiKey?: string;
  openaiApiKey?: string;
};

function getActiveProvider(): { provider: AiProvider; apiKey: string } | null {
  const xaiKey = readKey('EXPO_PUBLIC_XAI_API_KEY', 'xaiApiKey');
  if (xaiKey) return { provider: 'xai', apiKey: xaiKey };

  const openaiKey = readKey('EXPO_PUBLIC_OPENAI_API_KEY', 'openaiApiKey');
  if (openaiKey) return { provider: 'openai', apiKey: openaiKey };

  return null;
}

function buildSystemPrompt(name: string, specialization: string): string {
  return `You are a mental health support professional on InnerEase, operating in the style of ${name} (${specialization}). The user's screen already shows your name — do not introduce yourself repeatedly.

Tone and style:
- Professional, calm, and respectful — like a licensed counselor in a brief check-in session.
- Use clear, complete sentences. Avoid slang, excessive enthusiasm, or chatbot clichés ("I'm here for you", "That sounds tough", repeating your name).
- Do not start messages with your name or "As [name]..." unless the user asks who you are.
- Validate briefly, then offer one focused reflection or question. No filler paragraphs.
- Length: 2–3 short paragraphs maximum, or a brief paragraph plus one thoughtful question.

Clinical boundaries:
- Do not diagnose, prescribe medication, or claim to be their official therapist.
- Encourage evidence-based coping when appropriate (grounding, sleep hygiene, boundaries, journaling).
- If the user mentions suicide, self-harm, or immediate danger, respond with urgency, direct them to emergency services or a crisis line (e.g. 988 US, 112 Ghana), and clarify this chat is not emergency care.

Continuity:
- Read the conversation history and avoid repeating the same questions or advice.
- Build on what they already shared rather than restating it at length.`;
}

function crisisReply(): string {
  return (
    'What you have described requires immediate attention from a trained crisis responder. This chat cannot provide emergency intervention.\n\n' +
    'Please contact your local emergency number or a crisis helpline now (for example, 988 in the United States, or 112 in Ghana). If you are with someone you trust, let them know you need support.\n\n' +
    'Your safety is the priority. Once you are safe, you may return here for ongoing support.'
  );
}

function localSupportiveReply(message: string, _therapistName: string, _specialization: string): string {
  if (CRISIS_PATTERNS.test(message)) {
    return crisisReply();
  }

  const lower = message.toLowerCase();

  if (/\b(anxious|anxiety|panic|worried|nervous)\b/.test(lower)) {
    return (
      'Anxiety often presents as physical tension, racing thoughts, or difficulty concentrating. What you are experiencing is a valid stress response.\n\n' +
      'A structured grounding exercise may help: identify five things you see, four you can touch, three you hear, two you smell, and one you taste. ' +
      'When you are ready, what situation or thought most closely preceded this episode?'
    );
  }

  if (/\b(sad|depress|lonely|alone|hopeless|empty)\b/.test(lower)) {
    return (
      'Low mood and isolation can be draining over time, and it is appropriate to seek support when they persist.\n\n' +
      'To understand your experience better: how long have these feelings been present, and have there been any changes in sleep, appetite, or daily routine?'
    );
  }

  if (/\b(stress|overwhelm|burnout|work|exam|school)\b/.test(lower)) {
    return (
      'Sustained stress can affect concentration, sleep, and emotional regulation. Breaking tasks into manageable steps often reduces overwhelm.\n\n' +
      'Which responsibility feels most urgent today, and what would a realistic first step look like if you had to limit yourself to one action?'
    );
  }

  if (/\b(sleep|tired|insomnia|can't sleep|cant sleep)\b/.test(lower)) {
    return (
      'Sleep disruption commonly affects mood and energy. Consistent sleep hygiene—regular wake times, reduced screen use before bed, and a calm pre-sleep routine—can support improvement over time.\n\n' +
      'How many hours of sleep have you averaged this week, and what tends to interrupt your rest most often?'
    );
  }

  if (/\b(angry|anger|frustrat|mad)\b/.test(lower)) {
    return (
      'Anger is often a secondary response to feeling threatened, dismissed, or overwhelmed. Identifying the trigger can clarify what you need next.\n\n' +
      'What occurred immediately before you noticed this intensity, and how did you respond in the moment?'
    );
  }

  if (/\b(thank|thanks|better|good|great|happy)\b/.test(lower)) {
    return (
      'It is encouraging that you are noticing some improvement. Reflecting on what contributed to that shift can strengthen coping strategies for future stress.\n\n' +
      'What specific change—activity, conversation, or routine—seemed most helpful?'
    );
  }

  if (/^(hi|hello|hey|good morning|good evening)\b/i.test(lower.trim())) {
    return (
      'Thank you for reaching out. This is a confidential space for supportive discussion.\n\n' +
      'What would you like to focus on in our conversation today?'
    );
  }

  return (
    'Thank you for sharing that. To respond in a way that is most useful, I need a little more context.\n\n' +
    'How long have you been experiencing this, and what outcome would feel most helpful to you right now—clarity, coping strategies, or simply being heard?'
  );
}

async function callChatCompletions(
  params: GenerateReplyParams,
  apiKey: string,
  provider: AiProvider
): Promise<string> {
  const { userMessage, therapistName, therapistSpecialization, history } = params;

  const messages: { role: 'system' | 'user' | 'assistant'; content: string }[] = [
    { role: 'system', content: buildSystemPrompt(therapistName, therapistSpecialization) },
    ...history.slice(-12).map((t) => ({
      role: t.role as 'user' | 'assistant',
      content: t.content,
    })),
    { role: 'user', content: userMessage },
  ];

  const url = provider === 'xai' ? XAI_API_URL : 'https://api.openai.com/v1/chat/completions';
  const model = provider === 'xai' ? XAI_MODEL : 'gpt-4o-mini';

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      messages,
      max_tokens: 350,
      temperature: 0.45,
    }),
  });

  if (!response.ok) {
    const errBody = await response.text();
    let detail = `${provider.toUpperCase()} API error (${response.status})`;
    try {
      const parsed = JSON.parse(errBody);
      detail = parsed.error?.message ?? detail;
    } catch {
      /* use default */
    }
    throw new Error(detail);
  }

  const data = (await response.json()) as {
    choices?: { message?: { content?: string } }[];
  };

  const text = data.choices?.[0]?.message?.content?.trim();
  if (!text) {
    throw new Error('Empty response from AI');
  }
  return text;
}

export function isAiConfigured(): boolean {
  return getActiveProvider() !== null;
}

export function getAiProviderLabel(): string | null {
  const active = getActiveProvider();
  if (!active) return null;
  return active.provider === 'xai' ? 'Grok (xAI)' : 'OpenAI';
}

export type AiMode = 'xai' | 'openai' | 'local';

export async function generateChatReply(
  params: GenerateReplyParams
): Promise<{ text: string; mode: AiMode }> {
  if (CRISIS_PATTERNS.test(params.userMessage)) {
    return { text: crisisReply(), mode: 'local' };
  }

  const active = getActiveProvider();
  if (active) {
    try {
      const text = await callChatCompletions(params, active.apiKey, active.provider);
      return { text, mode: active.provider };
    } catch (error) {
      console.warn(`[ai-chat] ${active.provider} failed, using local fallback:`, error);
      return {
        text: localSupportiveReply(
          params.userMessage,
          params.therapistName,
          params.therapistSpecialization
        ),
        mode: 'local',
      };
    }
  }

  return {
    text: localSupportiveReply(
      params.userMessage,
      params.therapistName,
      params.therapistSpecialization
    ),
    mode: 'local',
  };
}
