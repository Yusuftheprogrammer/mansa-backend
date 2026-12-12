export function uniqueViolationCode(err: unknown): 'EMAIL_TAKEN' | 'PHONE_TAKEN' | 'DUPLICATE_VALUE' | null {
  const e = err as { driverError?: { code?: string; detail?: string } };
  if (e.driverError?.code !== '23505') return null;
  const detail = e.driverError.detail ?? '';
  if (detail.includes('(email)')) return 'EMAIL_TAKEN';
  if (detail.includes('(phone)')) return 'PHONE_TAKEN';
  return 'DUPLICATE_VALUE';
}