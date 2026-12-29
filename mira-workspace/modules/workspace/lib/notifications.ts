export type NotificationTone = "success" | "error";

export type Notify = (message: string, tone?: NotificationTone) => void;

export function errorMessage(error: unknown, fallback: string) {
  return error instanceof Error ? error.message : fallback;
}
