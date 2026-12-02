export function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

const baseStyles = `
  body { margin: 0; padding: 0; background: #070707; color: #f2efe9; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; }
  .wrap { width: 100%; padding: 40px 16px; background: #070707; }
  .card { max-width: 560px; margin: 0 auto; border: 1px solid rgba(255,255,255,0.12); border-radius: 14px; overflow: hidden; background: #0d0d0d; }
  .head { padding: 28px 32px; border-bottom: 1px solid rgba(255,255,255,0.1); }
  .brand { font-size: 22px; letter-spacing: -0.02em; color: #f2efe9; }
  .brand span { font-style: italic; }
  .brand small { display: block; margin-top: 6px; font-size: 9px; letter-spacing: 0.34em; text-transform: uppercase; color: #95928c; }
  .body { padding: 32px; }
  .eyebrow { font-size: 9px; letter-spacing: 0.22em; text-transform: uppercase; color: #95928c; margin: 0 0 14px; }
  h1 { font-size: 26px; line-height: 1.1; letter-spacing: -0.03em; margin: 0 0 14px; font-weight: 500; }
  p { font-size: 13px; line-height: 1.75; color: #b9b5ae; margin: 0 0 14px; }
  .box { margin: 22px 0; padding: 18px; border: 1px solid rgba(255,255,255,0.12); border-radius: 10px; background: rgba(255,255,255,0.03); }
  .box p { margin: 0; color: #d8d4cc; font-size: 13px; line-height: 1.7; }
  .box strong { color: #ffffff; }
  .btn { display: inline-block; margin-top: 10px; background: #f2efe9; color: #070707 !important; text-decoration: none; padding: 13px 22px; border-radius: 8px; font-size: 11px; font-weight: 700; letter-spacing: 0.1em; text-transform: uppercase; }
  .muted { font-size: 10px; color: #7f7c77; line-height: 1.7; }
  .foot { padding: 22px 32px; border-top: 1px solid rgba(255,255,255,0.08); }
  table { width: 100%; border-collapse: collapse; }
  td { padding: 8px 0; font-size: 12px; color: #b9b5ae; border-bottom: 1px solid rgba(255,255,255,0.07); }
  td.right { text-align: right; color: #f2efe9; }
`;

function layout(options: {
  title: string;
  eyebrow: string;
  content: string;
  footerNote?: string;
}) {
  return `<!doctype html>
<html lang="pt-BR">
<head><meta charset="utf-8" /><meta name="viewport" content="width=device-width, initial-scale=1" /><title>${escapeHtml(options.title)}</title><style>${baseStyles}</style></head>
<body>
  <div class="wrap">
    <div class="card">
      <div class="head">
        <div class="brand"><span>Souza</span> <small>Store Online</small></div>
      </div>
      <div class="body">
        <p class="eyebrow">${escapeHtml(options.eyebrow)}</p>
        ${options.content}
      </div>
      <div class="foot">
        <p class="muted">${escapeHtml(
          options.footerNote ||
            "Esta mensagem foi enviada pela Souza Store Online. Se você não reconhece esta compra, entre em contato com nosso atendimento.",
        )}</p>
      </div>
    </div>
    <p style="max-width:560px;margin:16px auto 0;text-align:center;font-size:9px;letter-spacing:0.16em;text-transform:uppercase;color:#5f5c58;">
      Souza Store Online — curadoria, entrega e atendimento
    </p>
  </div>
</body>
</html>`;
}

export function orderConfirmationEmail(input: {
  customerName: string;
  orderNumber: string;
  totalLabel: string;
  items: Array<{ name: string; quantity: number; totalLabel: string }>;
  orderUrl: string;
}) {
  const rows = input.items
    .map(
      (item) =>
        `<tr><td>${escapeHtml(item.name)} <span style="color:#7f7c77">× ${item.quantity}</span></td><td class="right">${escapeHtml(item.totalLabel)}</td></tr>`,
    )
    .join("");

  return layout({
    title: `Pedido ${input.orderNumber} confirmado`,
    eyebrow: "Pagamento confirmado",
    content: `
      <h1>Seu pedido foi confirmado.</h1>
      <p>Olá, ${escapeHtml(input.customerName)}. Recebemos a confirmação do pagamento do pedido <strong>${escapeHtml(input.orderNumber)}</strong>.</p>
      <div class="box">
        <table>${rows}</table>
        <p style="margin-top:14px;"><strong>Total: ${escapeHtml(input.totalLabel)}</strong></p>
      </div>
      <p>Você pode acompanhar o status e o histórico completo na sua conta.</p>
      <a class="btn" href="${escapeHtml(input.orderUrl)}">Ver meu pedido</a>
    `,
  });
}

export function digitalDeliveryEmail(input: {
  customerName: string;
  orderNumber: string;
  productName: string;
  instructions: string;
  orderUrl: string;
}) {
  return layout({
    title: `Entrega digital — ${input.productName}`,
    eyebrow: "Entrega digital",
    content: `
      <h1>Seu material está liberado.</h1>
      <p>Olá, ${escapeHtml(input.customerName)}. A entrega do produto digital do pedido <strong>${escapeHtml(input.orderNumber)}</strong> foi liberada.</p>
      <div class="box">
        <p><strong>${escapeHtml(input.productName)}</strong></p>
        <p style="margin-top:10px;">${escapeHtml(input.instructions).replace(/\n/g, "<br />")}</p>
      </div>
      <p>Este conteúdo é pessoal e intransferível. Não compartilhe o link de acesso.</p>
      <a class="btn" href="${escapeHtml(input.orderUrl)}">Abrir meu pedido</a>
    `,
  });
}

export function passwordResetEmail(input: {
  customerName: string;
  resetUrl: string;
  expiresInMinutes: number;
}) {
  return layout({
    title: "Redefinição de senha",
    eyebrow: "Segurança da conta",
    content: `
      <h1>Redefinir sua senha.</h1>
      <p>Olá, ${escapeHtml(input.customerName)}. Recebemos um pedido para redefinir a senha da sua conta.</p>
      <p>Este link expira em ${input.expiresInMinutes} minutos e só pode ser usado uma vez.</p>
      <a class="btn" href="${escapeHtml(input.resetUrl)}">Criar nova senha</a>
      <p style="margin-top:22px;" class="muted">Se não foi você, ignore esta mensagem. Sua senha atual continua válida.</p>
    `,
  });
}

export function testEmail() {
  return layout({
    title: "Teste de e-mail",
    eyebrow: "Configuração de e-mail",
    content: `
      <h1>Seu envio está funcionando.</h1>
      <p>Esta é uma mensagem de teste enviada pelo painel da Souza Store Online.</p>
      <p>Os próximos e-mails de pedidos e entregas digitais usarão a mesma configuração.</p>
    `,
  });
}
