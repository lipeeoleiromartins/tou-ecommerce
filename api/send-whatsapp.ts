import type { VercelRequest, VercelResponse } from "@vercel/node";

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Método não permitido." });
  }

  const { name, phone, message } = req.body ?? {};

  const cleanName = typeof name === "string" ? name.trim() : "";
  const cleanPhone = typeof phone === "string" ? phone.trim() : "";
  const cleanMessage = typeof message === "string" ? message.trim() : "";

  if (!cleanName || !cleanMessage) {
    return res.status(400).json({ error: "Nome e mensagem são obrigatórios." });
  }

  const apiUrl = process.env.WHATSAPP_API_URL;
  const apiToken = process.env.WHATSAPP_API_TOKEN;
  const targetPhone = process.env.WHATSAPP_TARGET_PHONE || "5511985070276";

  if (!apiUrl || !apiToken) {
    return res.status(500).json({
      error:
        "Variáveis de ambiente da API de WhatsApp não configuradas na Vercel.",
    });
  }

  const text = [
    "*Novo contato pelo site da TOŪ*",
    `*Nome:* ${cleanName}`,
    cleanPhone ? `*Telefone / WhatsApp:* ${cleanPhone}` : null,
    `*Mensagem:*\n${cleanMessage}`,
  ]
    .filter(Boolean)
    .join("\n\n");

  try {
    // Adapte o corpo (body) e o cabeçalho (Authorization) ao padrão exato do provedor escolhido
    const response = await fetch(apiUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiToken}`,
      },
      body: JSON.stringify({
        phone: targetPhone,
        message: text,
      }),
    });

    if (!response.ok) {
      const details = await response.text().catch(() => "");
      return res.status(502).json({
        error: "Falha ao enviar mensagem pelo provedor de WhatsApp.",
        details,
      });
    }

    return res.status(200).json({ ok: true });
  } catch {
    return res.status(500).json({
      error: "Erro interno ao conectar com o serviço de WhatsApp.",
    });
  }
}
