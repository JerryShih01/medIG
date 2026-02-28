export interface SearchResult {
  id: string;
  title: string;
  source: string;
  url: string;
  summary: string;
  date: string;
}

export interface TableRow {
  aspect: string;
  value1: string; // e.g., Old Drug / Placebo
  value2: string; // e.g., New Drug / Intervention
}

export interface IgPostContent {
  headline: string;
  caption: string;
  hashtags: string[];
  comparisonTable: {
    title: string;
    headers: [string, string, string]; // Aspect, Item A, Item B
    rows: TableRow[];
  };
}

export interface GeneratedPost {
  content: IgPostContent;
  imageUrl: string;
}

export enum LoadingState {
  IDLE,
  SEARCHING,
  GENERATING_POST,
  GENERATING_IMAGE,
  COMPLETE,
  ERROR
}