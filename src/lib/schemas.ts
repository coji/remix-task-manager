import { parseSafe, string } from "remix/data-schema";
import { maxLength, minLength } from "remix/data-schema/checks";

export const taskTitleSchema = string().pipe(
  { ...minLength(1), message: "タイトルを入力してください" },
  { ...maxLength(100), message: "100 文字以内で入力してください" },
);

export function validateTaskTitle(
  raw: string,
): { ok: true; value: string } | { ok: false; message: string } {
  const trimmed = raw.trim();
  const result = parseSafe(taskTitleSchema, trimmed);
  if (result.success) return { ok: true, value: result.value };
  return { ok: false, message: result.issues[0]?.message ?? "不正な入力です" };
}
