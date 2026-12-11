export interface CreditRequirement {
  item: string;
  value: string;
  note: string;
}

export interface AdvisingKeyPoint {
  label: string;
  detail: string;
}

export interface AdvisingAnswer {
  title: string;
  department: string;
  category: string;
  summary: string;
  keyPoints: AdvisingKeyPoint[];
  creditBreakdown: CreditRequirement[];
  cautionNote: string;
  followUpQuestions: string[];
}

export interface AdvisingCardEntry {
  id: string;
  question: string;
  selectedDepartment: string;
  createdAt: string;
  answer: AdvisingAnswer;
}

export interface ConversationTurn {
  question: string;
  department: string;
  title: string;
  summary: string;
}
