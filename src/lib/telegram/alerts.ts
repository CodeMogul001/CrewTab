/**
 * Telegram alert sending. Server side only.
 * Bot token stays in TELEGRAM_BOT_TOKEN, never in the browser.
 * Text formatting lives in format.ts so the UI preview can reuse it.
 */

export { formatAlert } from "./format";
export type { AlertKind } from "./format";

export async function sendTelegram(chatId: string, text: string): Promise<boolean> {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (!token) return false;
  const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ chat_id: chatId, text }),
  });
  return res.ok;
}
