import { execFileSync } from 'node:child_process';

// Backend jobs only. Store the workstation credential outside the Vite project.
// CI can supply a dedicated secret through the job environment instead.
export function analysisKey() {
  let key = process.env.ANALYSIS_SUPABASE_SECRET_KEY;
  if (!key && process.platform === 'darwin') {
    try {
      key = execFileSync('/usr/bin/security', [
        'find-generic-password', '-a', 'versa_analysis_jobs', '-s', 'Versa Supabase analysis jobs', '-w'
      ], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
    } catch { /* A missing or locked keychain must fail closed. */ }
  }
  if (!/^sb_secret_[A-Za-z0-9_-]{20,}$/.test(key ?? '')) {
    throw new Error('Set ANALYSIS_SUPABASE_SECRET_KEY in the job environment.');
  }
  return key;
}
