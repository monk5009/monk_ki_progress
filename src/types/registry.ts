export type ImplementationStatus = 'planned' | 'in_development' | 'implemented';
export type TestingStatus = 'untested' | 'tested' | 'production_ready';
export type LanguageCode = 'en' | 'hi' | 'es';

export interface CategoryDefinition {
  id: string;
  name: string;
  shortName: string;
  description: string;
  iconName: string;
  order: number;
}

export interface ToolSeoMetadata {
  title: string;
  description: string;
  keywords: string[];
}

export interface ToolExample {
  label: string;
  input: string;
  output: string;
}

export interface ToolDefinition {
  id: string;
  slug: string;
  name: string;
  shortDescription: string;
  categoryId: string;
  iconName: string;
  keywords: string[];
  synonyms: string[];
  naturalPhrases: string[];
  inputSummary: string;
  outputSummary: string;
  howToUse: string[];
  examples: ToolExample[];
  limitations: string[];
  relatedToolIds: string[];
  implementationStatus: ImplementationStatus;
  testingStatus: TestingStatus;
  releaseBatch: 1 | 2 | 3 | 4 | 5;
  addedDate?: string;
  privacyNote: string;
  seo: ToolSeoMetadata;
  shareable?: boolean;
  isNew?: boolean;
}

export interface FeedbackEntry {
  id: string;
  toolId: string;
  toolName: string;
  solved: boolean;
  reason?:
    | 'incorrect_result'
    | 'confusing_instructions'
    | 'bug'
    | 'missing_feature'
    | 'new_tool_request'
    | 'other';
  message: string;
  createdAt: string;
}

export interface SearchEvent {
  query: string;
  resultCount: number;
  timestamp: string;
}

export interface UsageRecord {
  toolId: string;
  views: number;
  completions: number;
  failures: number;
  lastUsedAt: string;
}

export interface AdminOverrides {
  disabledToolIds: string[];
  seoOverrides: Record<string, { title?: string; description?: string }>;
  analyticsId?: string;
  searchConsoleVerification?: string;
  enabledLanguages: LanguageCode[];
}
