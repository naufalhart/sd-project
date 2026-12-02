// Buat akun admin baru, atau ganti password kalau username sudah ada.
// Pemakaian: npm run admin:create -- <username> <password>
import { loadEnvConfig } from "@next/env";
loadEnvConfig(process.cwd());

async function main() {
  const [username, password] = process.argv.slice(2);
  if (!username || !password) throw new Error("Pemakaian: npm run admin:create -- <username> <password>");

  const { db } = await import("../db");
  const { adminUsers } = await import("../db/schema");
  const { hashPassword } = await import("../lib/password");

  const passwordHash = await hashPassword(password);
  await db
    .insert(adminUsers)
    .values({ username, passwordHash })
    .onConflictDoUpdate({ target: adminUsers.username, set: { passwordHash, updatedAt: new Date() } });
  console.log(`Akun admin "${username}" siap dipakai di /admin/login`);
  process.exit(0);
}

main().catch((e) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});
