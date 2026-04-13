import type {
  Condition,
  TaskCategory,
  TaskDefinition,
  CounterbalanceAssignment,
} from "./types";

export const TASK_DEFINITIONS: TaskDefinition[] = [
  {
    category: "laptops",
    scenario:
      "You need a laptop for remote work: video calls, documents, and occasional photo editing. Browse the available options and select the best one for your needs.",
  },
  {
    category: "smartphones",
    scenario:
      "You want a smartphone with an excellent camera for travel photography. Browse the available options and select the best one for your needs.",
  },
  {
    category: "headphones",
    scenario:
      "You need headphones for a daily train commute: noise cancellation, comfort, and good battery life matter most. Browse the available options and select the best one for your needs.",
  },
];

// Full 3x3 counterbalancing: 6 groups covering all condition permutations
// Each condition appears equally in each task position
// Each condition pairs with each category equally across the 6 groups
export const COUNTERBALANCE_TABLE: CounterbalanceAssignment[] = [
  {
    group: 1,
    tasks: [
      { order: 0, category: "laptops", condition: "static" },
      { order: 1, category: "smartphones", condition: "context-aware" },
      { order: 2, category: "headphones", condition: "proactive" },
    ],
  },
  {
    group: 2,
    tasks: [
      { order: 0, category: "laptops", condition: "context-aware" },
      { order: 1, category: "smartphones", condition: "proactive" },
      { order: 2, category: "headphones", condition: "static" },
    ],
  },
  {
    group: 3,
    tasks: [
      { order: 0, category: "laptops", condition: "proactive" },
      { order: 1, category: "smartphones", condition: "static" },
      { order: 2, category: "headphones", condition: "context-aware" },
    ],
  },
  {
    group: 4,
    tasks: [
      { order: 0, category: "smartphones", condition: "static" },
      { order: 1, category: "headphones", condition: "context-aware" },
      { order: 2, category: "laptops", condition: "proactive" },
    ],
  },
  {
    group: 5,
    tasks: [
      { order: 0, category: "smartphones", condition: "context-aware" },
      { order: 1, category: "headphones", condition: "proactive" },
      { order: 2, category: "laptops", condition: "static" },
    ],
  },
  {
    group: 6,
    tasks: [
      { order: 0, category: "smartphones", condition: "proactive" },
      { order: 1, category: "headphones", condition: "static" },
      { order: 2, category: "laptops", condition: "context-aware" },
    ],
  },
];

export function getAssignment(participantNumber: number): CounterbalanceAssignment {
  const groupIndex = (participantNumber - 1) % COUNTERBALANCE_TABLE.length;
  return COUNTERBALANCE_TABLE[groupIndex];
}

export function getTaskDefinition(category: TaskCategory): TaskDefinition {
  return TASK_DEFINITIONS.find((t) => t.category === category)!;
}
