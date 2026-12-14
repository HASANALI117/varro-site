import { auth } from '../src/lib/auth';

/** Creates a local seeded account from SEED_NAME, SEED_EMAIL and SEED_PASSWORD (in .env.local or the shell). */
async function main() {
  const { SEED_NAME = 'Demo', SEED_EMAIL, SEED_PASSWORD } = process.env;
  if (!SEED_EMAIL || !SEED_PASSWORD) throw new Error('Set SEED_EMAIL and SEED_PASSWORD in .env.local');
  await auth.api.signUpEmail({ body: { name: SEED_NAME, email: SEED_EMAIL, password: SEED_PASSWORD } });
  console.log(`Created ${SEED_EMAIL}`);
}

main().catch((e) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});
