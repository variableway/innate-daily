"use client";

import { useEffect, useState } from "react";
import type { BrowserAnnotation } from "@mira/core";
import type { Notify } from "@/modules/workspace/lib/notifications";
import { ANNOTATION_STORAGE_KEY, BROWSER_REVIEW_WORK_ID } from "./annotations";

export function useAnnotationStore(onNotify: Notify) {
  const [annotations, setAnnotations] = useState<BrowserAnnotation[]>([]);
  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(ANNOTATION_STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored) as BrowserAnnotation[];
        setAnnotations(parsed.map((annotation) => ({ ...annotation, workId: annotation.workId ?? BROWSER_REVIEW_WORK_ID })));
      }
    } catch {
      onNotify("标注记录读取失败，已使用空记录", "error");
    }
  }, [onNotify]);
  const commit = (next: BrowserAnnotation[]) => {
    setAnnotations(next);
    window.localStorage.setItem(ANNOTATION_STORAGE_KEY, JSON.stringify(next));
  };
  const update = (id: string, changes: Partial<BrowserAnnotation>) => commit(annotations.map((annotation) => annotation.id === id ? { ...annotation, ...changes } : annotation));
  return { annotations, commit, update };
}
