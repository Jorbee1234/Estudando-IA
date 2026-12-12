// Formatos comuns de credenciais. Não pega todo segredo, só os reconhecíveis.
const SECRET_PATTERNS = [
  /sb_secret_[\w-]{10,}/,
  /eyJ[\w-]{10,}\.[\w-]{10,}\.[\w-]{10,}/, // JWT (inclui service_role)
  /\bsk[-_][\w-]{16,}/,
  /\bgh[pousr]_[A-Za-z0-9]{20,}/,
  /\bgithub_pat_\w{20,}/,
  /\bAKIA[0-9A-Z]{16}\b/,
  /\bAIza[\w-]{30,}/,
  /\bxox[abprs]-[\w-]{10,}/,
  /-----BEGIN [A-Z ]*PRIVATE KEY-----/,
  /\b[a-z][a-z0-9+.-]*:\/\/[^\s/:@]+:[^\s/@]+@/i, // usuario:senha@host
  /\b(password|senha|secret|token|api[_-]?key)\s*[:=]\s*["']?[^\s"']{8,}/i,
];

export function containsSecret(text: string): boolean {
  return SECRET_PATTERNS.some((pattern) => pattern.test(text));
}
