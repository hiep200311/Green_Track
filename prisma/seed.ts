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



  // ==========================================
  // SEED FUEL EMISSION FACTORS
  // ==========================================
  console.log('\n🔥 Seeding Fuel Emission Factors...');

  // Stationary Combustion Factors
  const stationaryFactors = [
    {
      fuelType: 'Xăng',
      combustionType: 'stationary',
      defaultUnit: 'Lít',
      density: 0.75,
      nvc: 44.3,
      efCo2: 69300,
      efCh4: 3,
      efN2o: 0.6,
      gwpCh4: 27.9,
      gwpN2o: 273,
      country: 'VN',
      year: 2024,
      source: 'IPCC 2006 Guidelines for National Greenhouse Gas Inventories',
    },
    {
      fuelType: 'Dầu DO',
      combustionType: 'stationary',
      defaultUnit: 'Lít',
      density: 0.84,
      nvc: 43,
      efCo2: 74100,
      efCh4: 3,
      efN2o: 0.6,
      gwpCh4: 27.9,
      gwpN2o: 273,
      country: 'VN',
      year: 2024,
      source: 'IPCC 2006 Guidelines for National Greenhouse Gas Inventories',
    },
    {
      fuelType: 'Dầu FO',
      combustionType: 'stationary',
      defaultUnit: 'Lít',
      density: 0.98,
      nvc: 40.4,
      efCo2: 77400,
      efCh4: 3,
      efN2o: 0.6,
      gwpCh4: 27.9,
      gwpN2o: 273,
      country: 'VN',
      year: 2024,
      source: 'IPCC 2006 Guidelines for National Greenhouse Gas Inventories',
    },
    {
      fuelType: 'Antraxit',
      combustionType: 'stationary',
      defaultUnit: 'Kg',
      density: 1,
      nvc: 26.7,
      efCo2: 98300,
      efCh4: 1,
      efN2o: 1.5,
      gwpCh4: 27.9,
      gwpN2o: 273,
      country: 'VN',
      year: 2024,
      source: 'IPCC 2006 Guidelines for National Greenhouse Gas Inventories',
    },
    {
      fuelType: 'Khí hóa lỏng',
      combustionType: 'stationary',
      defaultUnit: 'Kg',
      density: 1,
      nvc: 47.3,
      efCo2: 63100,
      efCh4: 1,
      efN2o: 0.1,
      gwpCh4: 27.9,
      gwpN2o: 273,
      country: 'VN',
      year: 2024,
      source: 'IPCC 2006 Guidelines for National Greenhouse Gas Inventories',
    },
    {
      fuelType: 'Khí tự nhiên',
      combustionType: 'stationary',
      defaultUnit: 'Kg',
      density: 1,
      nvc: 48,
      efCo2: 56100,
      efCh4: 1,
      efN2o: 0.1,
      gwpCh4: 27.9,
      gwpN2o: 273,
      country: 'VN',
      year: 2024,
      source: 'IPCC 2006 Guidelines for National Greenhouse Gas Inventories',
    },
    {
      fuelType: 'Than sub-bitum',
      combustionType: 'stationary',
      defaultUnit: 'Kg',
      density: 1,
      nvc: 18.9,
      efCo2: 96100,
      efCh4: 1,
      efN2o: 1.5,
      gwpCh4: 27.9,
      gwpN2o: 273,
      country: 'VN',
      year: 2024,
      source: 'IPCC 2006 Guidelines for National Greenhouse Gas Inventories',
    },
    {
      fuelType: 'Dầu thô',
      combustionType: 'stationary',
      defaultUnit: 'Lít',
      density: 0.85,
      nvc: 42.3,
      efCo2: 73000,
      efCh4: 3,
      efN2o: 0.6,
      gwpCh4: 27.9,
      gwpN2o: 273,
      country: 'VN',
      year: 2024,
      source: 'IPCC 2006 Guidelines for National Greenhouse Gas Inventories',
    },
    {
      fuelType: 'Sinh khối',
      combustionType: 'stationary',
      defaultUnit: 'Kg',
      density: 1,
      nvc: 15.6,
      efCo2: 100000,
      efCh4: 30,
      efN2o: 4,
      gwpCh4: 27.9,
      gwpN2o: 273,
      country: 'VN',
      year: 2024,
      source: 'IPCC 2006 Guidelines for National Greenhouse Gas Inventories',
    },
    {
      fuelType: 'Than củi',
      combustionType: 'stationary',
      defaultUnit: 'Kg',
      density: 1,
      nvc: 29.5,
      efCo2: 11200,
      efCh4: 200,
      efN2o: 4,
      gwpCh4: 27.9,
      gwpN2o: 273,
      country: 'VN',
      year: 2024,
      source: 'IPCC 2006 Guidelines for National Greenhouse Gas Inventories',
    },
  ];

  // Mobile Combustion Factors
  const mobileFactors = [
    {
      fuelType: 'Xăng',
      combustionType: 'mobile',
      defaultUnit: 'Lít',
      density: 0.75,
      nvc: 44.3,
      efCo2: 69300,
      efCh4: 33,
      efN2o: 3.2,
      gwpCh4: 27.9,
      gwpN2o: 273,
      country: 'VN',
      year: 2024,
      source: 'IPCC 2006 Guidelines for National Greenhouse Gas Inventories',
    },
    {
      fuelType: 'Dầu DO',
      combustionType: 'mobile',
      defaultUnit: 'Lít',
      density: 0.84,
      nvc: 43,
      efCo2: 74100,
      efCh4: 3.9,
      efN2o: 3.9,
      gwpCh4: 27.9,
      gwpN2o: 273,
      country: 'VN',
      year: 2024,
      source: 'IPCC 2006 Guidelines for National Greenhouse Gas Inventories',
    },
    {
      fuelType: 'Khí tự nhiên',
      combustionType: 'mobile',
      defaultUnit: 'Kg',
      density: 1,
      nvc: 48,
      efCo2: 63100,
      efCh4: 92,
      efN2o: 3,
      gwpCh4: 27.9,
      gwpN2o: 273,
      country: 'VN',
      year: 2024,
      source: 'IPCC 2006 Guidelines for National Greenhouse Gas Inventories',
    },
    {
      fuelType: 'Khí Hóa Lỏng',
      combustionType: 'mobile',
      defaultUnit: 'Kg',
      density: 1,
      nvc: 47.3,
      efCo2: 56100,
      efCh4: 92,
      efN2o: 3,
      gwpCh4: 27.9,
      gwpN2o: 273,
      country: 'VN',
      year: 2024,
      source: 'IPCC 2006 Guidelines for National Greenhouse Gas Inventories',
    },
  ];

  // Insert all factors
  for (const factor of [...stationaryFactors, ...mobileFactors]) {
    await prisma.fuelEmissionFactor.create({
      data: factor,
    });
    console.log(`✅ Created ${factor.combustionType} factor: ${factor.fuelType}`);
  }

  console.log(`\n✅ Seeded ${stationaryFactors.length + mobileFactors.length} fuel emission factors`);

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
