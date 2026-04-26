export interface ErrorLogContext {
  feature: string;
  operation?: string;
  metadata?: Record<string, unknown>;
}

function normalizeError(error: unknown): { name: string; message: string; stack: string | undefined } {
  if (error instanceof Error) {
    return {
      name: error.name,
      message: error.message,
      stack: error.stack,
    };
  }

  return {
    name: 'UnknownError',
    message: String(error),
    stack: undefined,
  };
}

export function logError(error: unknown, context: ErrorLogContext): void {
  const normalized = normalizeError(error);

  console.error('[MissionControlError]', {
    timestamp: new Date().toISOString(),
    feature: context.feature,
    operation: context.operation ?? 'unspecified',
    message: normalized.message,
    name: normalized.name,
    stack: normalized.stack,
    metadata: context.metadata ?? {},
  });
}

export function logWarning(message: string, context: ErrorLogContext): void {
  console.warn('[MissionControlWarning]', {
    timestamp: new Date().toISOString(),
    feature: context.feature,
    operation: context.operation ?? 'unspecified',
    message,
    metadata: context.metadata ?? {},
  });
}
