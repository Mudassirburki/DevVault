export function sanitizeApiKeyInput(rawKey: string): string {
  return rawKey.replace(/[\r\n\t\u200B-\u200D\uFEFF]/g, '').trim();
}

export function validateApiKeyInput(rawKey: string): string | null {
  const cleaned = sanitizeApiKeyInput(rawKey);
  if (cleaned.length === 0) {
    return 'API key cannot be empty.';
  }
  if (/\s/.test(cleaned)) {
    return 'API key cannot contain spaces.';
  }
  if (!/^[\x21-\x7E]+$/.test(cleaned)) {
    return 'API key contains unsupported or invisible characters.';
  }
  if (cleaned.length < 16) {
    return 'API key appears too short. Please check your credential.';
  }
  return null;
}

export function maskApiKey(apiKey: string): string {
  const trimmed = sanitizeApiKeyInput(apiKey);
  if (trimmed.length <= 6) {
    return '••••••';
  }
  const lastFour = trimmed.slice(-4);
  return `•••• •••• ${lastFour}`;
}
