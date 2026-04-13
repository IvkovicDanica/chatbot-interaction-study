// ============================================================
// Product Types
// ============================================================

export type ProductCategory = "laptops" | "smartphones" | "headphones";

export interface Product {
  id: string;
  name: string;
  brand: string;
  category: ProductCategory;
  price: number;
  imageUrl: string;
  rating: number;
  reviewCount: number;
  summary: string;
  description: string;
  specs: Record<string, string | number>;
  pros: string[];
  cons: string[];
  tags: string[];
}

// ============================================================
// Experiment Types
// ============================================================

export type Condition = "static" | "context-aware" | "proactive";

export type TaskCategory = ProductCategory;

export interface TaskDefinition {
  category: TaskCategory;
  scenario: string;
}

export interface CounterbalanceAssignment {
  group: number;
  tasks: Array<{
    order: number;
    category: TaskCategory;
    condition: Condition;
  }>;
}

// ============================================================
// Session Types
// ============================================================

export interface Session {
  id: string;
  participantId: string;
  counterbalanceGroup: number;
  currentTaskIndex: number;
  createdAt: string;
}

export interface SessionTask {
  order: number;
  category: TaskCategory;
  condition: Condition;
  startedAt: string | null;
  completedAt: string | null;
  selectedProductId: string | null;
}

// ============================================================
// Interaction Event Types
// ============================================================

export type EventType =
  | "page_view"
  | "product_click"
  | "detail_view"
  | "add_to_cart"
  | "remove_from_cart"
  | "search"
  | "filter_change"
  | "sort_change"
  | "comparison_click"
  | "faq_visit"
  | "chat_open"
  | "chat_close"
  | "chat_message_sent"
  | "task_completed"
  | "purchase";

export interface InteractionEvent {
  id?: number;
  sessionId: string;
  taskIndex: number;
  eventType: EventType;
  eventData: Record<string, unknown>;
  page: string;
  timestamp: string;
  serverTimestamp?: string;
}

// ============================================================
// Interaction State Types
// ============================================================

export type InteractionState =
  | "browsing"
  | "comparing"
  | "hesitating"
  | "struggling"
  | "decided";

export interface StateDetectorOutput {
  state: InteractionState;
  evidence: string[];
  detectedAt: string;
}

// ============================================================
// Chat Types
// ============================================================

export type ChatRole = "user" | "assistant" | "proactive";

export interface ChatMessage {
  id?: number;
  sessionId: string;
  taskIndex: number;
  role: ChatRole;
  content: string;
  condition: Condition;
  contextSnapshot: Record<string, unknown> | null;
  triggerType: string | null;
  responseTimeMs: number | null;
  timestamp: string;
}

// ============================================================
// Proactive Trigger Types
// ============================================================

export type TriggerType =
  | "T_comparing"
  | "T_hesitating"
  | "T_struggling";

export interface TriggerResult {
  triggerType: TriggerType;
  message: string;
  priority: number;
  interactionState: InteractionState;
}

export interface ProactiveLogEntry {
  id?: number;
  sessionId: string;
  taskIndex: number;
  triggerType: TriggerType;
  fired: boolean;
  suppressionReason: string | null;
  timestamp: string;
}

export interface TriggerManagerConfig {
  maxTriggersPerSession: number;
  minTimeBetweenTriggersMs: number;
  sessionGracePeriodMs: number;
}

// ============================================================
// Survey Types
// ============================================================

export type SurveyType = "pre_study" | "post_task" | "post_study";

export interface SurveyResponse {
  id?: number;
  sessionId: string;
  taskIndex: number;
  surveyType: SurveyType;
  responses: Record<string, unknown>;
  timestamp: string;
}

// ============================================================
// Context Types (for LLM prompts)
// ============================================================

export interface PageContext {
  pageType: string;
  currentProductId: string | null;
  currentCategory: TaskCategory | null;
  viewedProducts: string[];
  cartItems: string[];
  recentSearches: string[];
  activeFilters: Record<string, string>;
  interactionState: InteractionState;
  sessionDurationMs: number;
  recentActions: string[];
}
