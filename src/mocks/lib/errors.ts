import type { ProblemDetail, ValidationProblem } from "@shared/api/types";

let traceCounter = 0;

function nextTraceId(): string {
  traceCounter += 1;
  return `mock-trace-${Date.now().toString(16)}-${traceCounter}`;
}

export function problemDetail(
  code: string,
  title: string,
  message: string,
): ProblemDetail {
  return {
    code,
    title,
    message,
    trace_id: nextTraceId(),
  };
}

export function validationProblem(
  errors: Array<{ field: string; message: string; code?: string }>,
  message = "Запрос содержит некорректные поля.",
): ValidationProblem {
  return {
    code: "validation_failed",
    title: "Ошибка валидации",
    message,
    trace_id: nextTraceId(),
    errors: errors.map((error) => ({
      field: error.field,
      message: error.message,
      ...(error.code ? { code: error.code } : {}),
    })),
  };
}
