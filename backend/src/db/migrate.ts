import { execSync } from 'child_process';

console.log('Running Prisma migrations...');
execSync('npx prisma migrate deploy', { stdio: 'inherit' });
console.log('Migrations complete.');
