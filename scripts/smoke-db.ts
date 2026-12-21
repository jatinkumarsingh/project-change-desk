import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
const p = new PrismaClient();
(async () => {
  const [orgs, users, projects, versions] = await Promise.all([
    p.organisation.count(),
    p.user.count(),
    p.project.count(),
    p.version.count(),
  ]);
  const alphaDesigner = await p.user.findUnique({ where: { email: 'designer@alpha.test' } });
  console.log('Row counts:', { orgs, users, projects, versions });
  console.log('alpha designer:', alphaDesigner?.name, alphaDesigner?.role);
  await p.$disconnect();
})();
