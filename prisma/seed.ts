import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seeding...');

  // Hash strong password for test users (meets requirements: uppercase, lowercase, number, special char)
  const hashedPassword = await bcrypt.hash('Password123!', 10);

  // Create test company
  const company = await prisma.company.create({
    data: {
      name: 'Green Energy Corp',
      sector: 'Renewable Energy',
      country: 'Vietnam',
      state: 'Ho Chi Minh',
      city: 'District 1',
      address: '123 Green Street, District 1',
      latitude: 10.762622,
      longitude: 106.660172,
      postalCode: '700000',
    },
  });
  console.log('✅ Created company:', company.name);

  // Create system admin user (no companyId)
  const systemAdmin = await prisma.user.upsert({
    where: { email: 'admin@greentrack.com' },
    update: {},
    create: {
      email: 'admin@greentrack.com',
      passwordHash: hashedPassword,
      fullName: 'System Administrator',
      phone: '+84901234567',
      role: 'SYSTEM_ADMIN',
      isActive: true,
    },
  });
  console.log('✅ Created system admin:', systemAdmin.email);

  // Create company admin user
  const companyAdmin = await prisma.user.upsert({
    where: { email: 'company@greentrack.com' },
    update: {},
    create: {
      email: 'company@greentrack.com',
      passwordHash: hashedPassword,
      fullName: 'Company Administrator',
      phone: '+84901234568',
      companyId: company.id,
      role: 'COMPANY_ADMIN',
      isActive: true,
    },
  });
  console.log('✅ Created company admin:', companyAdmin.email);

  // Create another company admin
  const companyUser = await prisma.user.upsert({
    where: { email: 'user@greentrack.com' },
    update: {},
    create: {
      email: 'user@greentrack.com',
      passwordHash: hashedPassword,
      fullName: 'Company User',
      phone: '+84901234569',
      companyId: company.id,
      role: 'COMPANY_ADMIN',
      isActive: true,
    },
  });
  console.log('✅ Created company user:', companyUser.email);

  console.log('\n🎉 Database seeding completed successfully!');
  console.log('\n📧 Test Credentials:');
  console.log('   System Admin: admin@greentrack.com / Password123!');
  console.log('   Company Admin: company@greentrack.com / Password123!');
  console.log('   Company User: user@greentrack.com / Password123!\n');
}

main()
  .catch((e) => {
    console.error('❌ Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
