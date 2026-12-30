import "server-only";

function webhook(name: "DISCORD_ORDER_WEBHOOK_URL" | "ADMIN_DISCORD_WEBHOOK_URL" | "DISCORD_IMAGE_WEBHOOK_URL") {
  const url = process.env[name]?.trim();
  return url?.startsWith("https://discord.com/api/webhooks/") ? url : null;
}

export const hasOtp = () => Boolean(webhook("ADMIN_DISCORD_WEBHOOK_URL"));
export const hasImageChannel = () => Boolean(webhook("DISCORD_IMAGE_WEBHOOK_URL"));

async function post(url: string, content: string) {
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    // Không cho nội dung khách nhập ping @everyone
    body: JSON.stringify({ content: content.slice(0, 1900), allowed_mentions: { parse: [] } }),
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) throw new Error(`Discord HTTP ${res.status}`);
}

export async function notifyOrder(content: string) {
  const url = webhook("DISCORD_ORDER_WEBHOOK_URL");
  if (!url) return;
  // Lỗi thông báo không được làm hỏng đơn hàng
  await post(url, content).catch((e) => console.error("Discord order:", e.message));
}

export async function sendOtp(username: string, code: string) {
  await post(webhook("ADMIN_DISCORD_WEBHOOK_URL")!, `🔐 Mã OTP đăng nhập của **${username}**: \`${code}\` (5 phút)`);
}

/** Đăng ảnh vào kênh Discord, trả về id tin nhắn (id này không hết hạn) */
export async function uploadImage(blob: Blob, filename: string): Promise<string> {
  const form = new FormData();
  form.append("files[0]", blob, filename);
  const res = await fetch(`${webhook("DISCORD_IMAGE_WEBHOOK_URL")}?wait=true`, { method: "POST", body: form });
  if (!res.ok) throw new Error(`Discord upload HTTP ${res.status}`);
  return ((await res.json()) as { id: string }).id;
}

/** Link CDN của Discord có hạn, nên mỗi lần cần thì hỏi lại link mới theo id tin nhắn */
export async function freshImageUrl(messageId: string): Promise<string | null> {
  const base = webhook("DISCORD_IMAGE_WEBHOOK_URL");
  if (!base) return null;
  const res = await fetch(`${base}/messages/${messageId}`, { cache: "no-store" });
  if (!res.ok) return null;
  const data = (await res.json()) as { attachments?: { url: string }[] };
  return data.attachments?.[0]?.url ?? null;
}
