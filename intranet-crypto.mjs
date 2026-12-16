// Only encrypted content is published. No password or password verifier is stored.
function bytes(value) {
  if (typeof value !== 'string') throw new Error('Invalid encrypted payload');
  const decoded = atob(value);
  const result = new Uint8Array(decoded.length);
  for (let i = 0; i < decoded.length; i += 1) result[i] = decoded.charCodeAt(i);
  return result;
}

export function decodeIntranetDocument(file) {
  if (!file || typeof file.title !== 'string' || !file.title.trim() ||
      typeof file.filename !== 'string' || !/\.docx$/i.test(file.filename) ||
      /[/\\\u0000-\u001f\u007f]/.test(file.filename) ||
      file.type !== 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
      !Number.isSafeInteger(file.size) || file.size <= 0) {
    throw new Error('Invalid intranet document');
  }
  const data = bytes(file.data);
  if (data.length !== file.size) throw new Error('Invalid document size');
  return data;
}
export async function decryptIntranet(payload, password) {
  if (payload?.version !== 1 || payload.iterations !== 600000 || typeof password !== 'string' || !password) {
    throw new Error('Invalid encrypted payload or password');
  }
  const salt = bytes(payload.salt), iv = bytes(payload.iv), encrypted = bytes(payload.encrypted);
  if (salt.length !== 16 || iv.length !== 12 || encrypted.length < 17) throw new Error('Invalid encrypted payload');
  const material = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveKey']);
  const key = await crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:600000,hash:'SHA-256'}, material, {name:'AES-GCM',length:256}, false, ['decrypt']);
  const plain = await crypto.subtle.decrypt({name:'AES-GCM',iv}, key, encrypted);
  try {
    const content = JSON.parse(new TextDecoder('utf-8', {fatal:true}).decode(plain));
    if (typeof content.title !== 'string' || typeof content.intro !== 'string' || !Array.isArray(content.sections)) throw new Error('Invalid content');
    if (content.documents !== undefined && !Array.isArray(content.documents)) throw new Error('Invalid documents');
    return content;
  } finally {
    new Uint8Array(plain).fill(0);
  }
}
