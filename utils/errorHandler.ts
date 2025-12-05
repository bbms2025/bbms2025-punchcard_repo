/**
 * Centralized Error Handler
 * Provides retry logic, graceful degradation, and user-friendly error messages
 * 
 * Requirements: 2.4, 10.3
 */

export enum ErrorType {
  AI_SERVICE = 'AI_SERVICE',
  EXECUTION = 'EXECUTION',
  VALIDATION = 'VALIDATION',
  STATE_MANAGEMENT = 'STATE_MANAGEMENT',
  NETWORK = 'NETWORK',
  TIMEOUT = 'TIMEOUT',
  UNKNOWN = 'UNKNOWN'
}

export interface ErrorContext {
  type: ErrorType;
  operation: string;
  originalError: Error;
  metadata?: Record<string, unknown>;
}

export interface ErrorResult {
  success: false;
  error: string;
  userMessage: string;
  canRetry: boolean;
  suggestions: string[];
}

/**
 * Retry configuration
 */
interface RetryConfig {
  maxAttempts: number;
  initialDelayMs: number;
  maxDelayMs: number;
  backoffMultiplier: number;
}

const DEFAULT_RETRY_CONFIG: RetryConfig = {
  maxAttempts: 3,
  initialDelayMs: 1000,
  maxDelayMs: 10000,
  backoffMultiplier: 2
};

/**
 * Sleep utility for retry delays
 */
function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * Calculate exponential backoff delay
 */
function calculateBackoffDelay(
  attempt: number,
  config: RetryConfig
): number {
  const delay = config.initialDelayMs * Math.pow(config.backoffMultiplier, attempt - 1);
  return Math.min(delay, config.maxDelayMs);
}

/**
 * Retry a function with exponential backoff
 */
export async function retryWithBackoff<T>(
  fn: () => Promise<T>,
  config: Partial<RetryConfig> = {}
): Promise<T> {
  const retryConfig = { ...DEFAULT_RETRY_CONFIG, ...config };
  let lastError: Error;

  for (let attempt = 1; attempt <= retryConfig.maxAttempts; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error instanceof Error ? error : new Error(String(error));
      
      // Don't retry on last attempt
      if (attempt === retryConfig.maxAttempts) {
        break;
      }

      // Calculate delay and wait
      const delay = calculateBackoffDelay(attempt, retryConfig);
      console.warn(
        `Attempt ${attempt}/${retryConfig.maxAttempts} failed. Retrying in ${delay}ms...`,
        lastError.message
      );
      
      await sleep(delay);
    }
  }

  throw lastError!;
}

/**
 * Classify error type from error object
 */
function classifyError(error: Error): ErrorType {
  const message = error.message.toLowerCase();
  
  if (message.includes('timeout') || message.includes('timed out')) {
    return ErrorType.TIMEOUT;
  }
  if (message.includes('network') || message.includes('fetch') || message.includes('connection')) {
    return ErrorType.NETWORK;
  }
  if (message.includes('api') || message.includes('gemini') || message.includes('rate limit')) {
    return ErrorType.AI_SERVICE;
  }
  if (message.includes('execution') || message.includes('runtime')) {
    return ErrorType.EXECUTION;
  }
  if (message.includes('validation') || message.includes('invalid')) {
    return ErrorType.VALIDATION;
  }
  if (message.includes('storage') || message.includes('quota')) {
    return ErrorType.STATE_MANAGEMENT;
  }
  
  return ErrorType.UNKNOWN;
}

/**
 * Generate user-friendly error message based on error type
 */
function getUserFriendlyMessage(type: ErrorType, operation: string): string {
  const messages: Record<ErrorType, string> = {
    [ErrorType.AI_SERVICE]: `We're having trouble connecting to our AI service. This might be temporary.`,
    [ErrorType.EXECUTION]: `There was a problem running your program. The code might have an issue.`,
    [ErrorType.VALIDATION]: `The input provided doesn't meet the requirements. Please check and try again.`,
    [ErrorType.STATE_MANAGEMENT]: `We couldn't save your progress. Your browser storage might be full.`,
    [ErrorType.NETWORK]: `Network connection issue. Please check your internet connection.`,
    [ErrorType.TIMEOUT]: `The operation took too long and was cancelled. Please try again.`,
    [ErrorType.UNKNOWN]: `Something unexpected happened while ${operation}.`
  };
  
  return messages[type];
}

/**
 * Generate suggestions based on error type
 */
function getSuggestions(type: ErrorType): string[] {
  const suggestions: Record<ErrorType, string[]> = {
    [ErrorType.AI_SERVICE]: [
      'Wait a moment and try again',
      'Check your internet connection',
      'The service might be experiencing high traffic'
    ],
    [ErrorType.EXECUTION]: [
      'Review your card sequence',
      'Try a simpler combination first',
      'Check the challenge objectives'
    ],
    [ErrorType.VALIDATION]: [
      'Review the requirements',
      'Check for empty or invalid inputs',
      'Make sure all required fields are filled'
    ],
    [ErrorType.STATE_MANAGEMENT]: [
      'Clear some browser data to free up space',
      'Try using a different browser',
      'Export your progress if possible'
    ],
    [ErrorType.NETWORK]: [
      'Check your internet connection',
      'Try refreshing the page',
      'Wait a moment and try again'
    ],
    [ErrorType.TIMEOUT]: [
      'Try again with a simpler request',
      'Check your internet connection',
      'The service might be busy'
    ],
    [ErrorType.UNKNOWN]: [
      'Try refreshing the page',
      'Clear your browser cache',
      'Contact support if the problem persists'
    ]
  };
  
  return suggestions[type];
}

/**
 * Determine if an error is retryable
 */
function isRetryable(type: ErrorType): boolean {
  return [
    ErrorType.AI_SERVICE,
    ErrorType.NETWORK,
    ErrorType.TIMEOUT
  ].includes(type);
}

/**
 * Handle an error and return structured error result
 */
export function handleError(
  error: Error,
  operation: string,
  metadata?: Record<string, unknown>
): ErrorResult {
  const type = classifyError(error);
  const userMessage = getUserFriendlyMessage(type, operation);
  const suggestions = getSuggestions(type);
  const canRetry = isRetryable(type);

  // Log error for debugging
  console.error(`Error in ${operation}:`, {
    type,
    message: error.message,
    metadata,
    stack: error.stack
  });

  return {
    success: false,
    error: error.message,
    userMessage,
    canRetry,
    suggestions
  };
}

/**
 * Handle AI service errors specifically
 */
export async function handleAIError(
  error: Error,
  context: string
): Promise<ErrorResult> {
  console.error(`AI Error in ${context}:`, error);
  
  return {
    success: false,
    error: error.message,
    userMessage: 'Our AI service is temporarily unavailable. Please try again in a moment.',
    canRetry: true,
    suggestions: [
      'Wait a few seconds and try again',
      'The AI service might be experiencing high demand',
      'Check your internet connection'
    ]
  };
}

/**
 * Handle execution errors specifically
 */
export function handleExecutionError(
  error: string,
  code: string
): ErrorResult {
  return {
    success: false,
    error,
    userMessage: 'Your program encountered an error during execution.',
    canRetry: false,
    suggestions: [
      'Review your card sequence carefully',
      'Check the error message for clues',
      'Try removing the last card and running again',
      'Start with a simpler program'
    ]
  };
}

/**
 * Handle validation errors specifically
 */
export function handleValidationError(
  issues: string[]
): ErrorResult {
  return {
    success: false,
    error: issues.join('; '),
    userMessage: 'The input provided is not valid.',
    canRetry: false,
    suggestions: [
      'Check that all required fields are filled',
      'Make sure inputs meet the requirements',
      'Review the validation messages'
    ]
  };
}

/**
 * Handle empty deck error
 */
export function handleEmptyDeckError(): ErrorResult {
  return {
    success: false,
    error: 'Deck is empty',
    userMessage: 'Please add cards to your deck before running the program.',
    canRetry: false,
    suggestions: [
      'Drag cards from the library to the deck',
      'You need at least one card to run a program',
      'Check the challenge objectives for guidance'
    ]
  };
}

/**
 * Handle invalid card error
 */
export function handleInvalidCardError(cardId: string): ErrorResult {
  return {
    success: false,
    error: `Invalid card: ${cardId}`,
    userMessage: 'One or more cards in your deck are invalid.',
    canRetry: false,
    suggestions: [
      'Remove the invalid card and try again',
      'Make sure all cards are from the current library',
      'Try clearing the deck and starting fresh'
    ]
  };
}

/**
 * Handle API timeout error
 */
export function handleTimeoutError(operation: string): ErrorResult {
  return {
    success: false,
    error: 'Operation timeout',
    userMessage: `The ${operation} operation took too long and was cancelled.`,
    canRetry: true,
    suggestions: [
      'Try again with a simpler request',
      'Check your internet connection',
      'The service might be experiencing delays'
    ]
  };
}

/**
 * Handle invalid subject error
 */
export function handleInvalidSubjectError(reason?: string): ErrorResult {
  return {
    success: false,
    error: reason || 'Invalid subject',
    userMessage: 'The subject you entered is not appropriate or valid.',
    canRetry: false,
    suggestions: [
      'Try a different subject name',
      'Make sure the subject is educational',
      'Choose from the suggested subjects instead'
    ]
  };
}

/**
 * Graceful degradation wrapper
 * Attempts operation, falls back to default value on failure
 */
export async function withGracefulDegradation<T>(
  operation: () => Promise<T>,
  fallback: T,
  operationName: string
): Promise<T> {
  try {
    return await operation();
  } catch (error) {
    console.warn(
      `Operation "${operationName}" failed, using fallback:`,
      error instanceof Error ? error.message : error
    );
    return fallback;
  }
}

/**
 * Safe async operation wrapper
 * Returns either result or error result
 */
export async function safeAsync<T>(
  operation: () => Promise<T>,
  operationName: string,
  metadata?: Record<string, unknown>
): Promise<{ success: true; data: T } | ErrorResult> {
  try {
    const data = await operation();
    return { success: true, data };
  } catch (error) {
    return handleError(
      error instanceof Error ? error : new Error(String(error)),
      operationName,
      metadata
    );
  }
}
