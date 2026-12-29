import type { BrowserAnnotation } from "@mira/core";

export type { BrowserAnnotation };

export interface PendingElementSelection {
  selector: string;
  tagName: string;
  snippet: string;
  left: number;
  top: number;
}

export interface AnnotationForwardTarget {
  annotation: BrowserAnnotation;
  targetAgentId: string;
}

export const ANNOTATION_STORAGE_KEY = "mira-browser-annotations-v1";
export const DEMO_PAGE_URL = "/browser-demo";
export const BROWSER_REVIEW_WORK_ID = "work-browser-review";
