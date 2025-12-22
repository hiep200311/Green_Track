import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

// Helper to handle BigInt for JSON serialization in logs
(BigInt.prototype as any).toJSON = function () {
  return this.toString();
};

async function main() {
  console.log('🚀 Starting MASSIVE test data seeding for admin dashboard...');

  const hashedPassword = await bcrypt.hash('Password123!', 10);

  // 1. Get or Create Test Company
  let company = await prisma.company.findFirst({
    where: { name: 'Green Test Corp' },
  });
  if (!company) {
    company = await prisma.company.create({
      data: {
        name: 'Green Test Corp',
        sector: 'Manufacturing & logistics',
        country: 'Vietnam',
        state: 'Da Nang',
        city: 'Hai Chau',
        address: '99 Test Avenue, Hai Chau Dist',
        latitude: 16.0544,
        longitude: 108.2022,
        postalCode: '550000',
      },
    });
    console.log('✅ Created Company:', company.name);
  } else {
    console.log('ℹ️  Using existing company:', company.name);
  }

  // 2. Get or Create Main Admin User
  const adminEmail = 'test_admin@greentrack.com';
  const user = await prisma.user.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      email: adminEmail,
      passwordHash: hashedPassword,
      fullName: 'Test Administrator',
      phone: '+84999999999',
      companyId: company.id,
      role: 'COMPANY_ADMIN',
      isActive: true,
    },
  });
  console.log('✅ Users: Main admin ready:', user.email);

  // 3. Create Additional Users (Members Tab)
  const additionalUsers = [
    {
      name: 'Nguyen Van A',
      email: 'user_a@greentrack.com',
      role: 'COMPANY_ADMIN',
      phone: '0901111111',
    },
    {
      name: 'Tran Thi B',
      email: 'user_b@greentrack.com',
      role: 'COMPANY_ADMIN',
      phone: '0901111112',
    },
    {
      name: 'Le Van C',
      email: 'user_c@greentrack.com',
      role: 'COMPANY_ADMIN',
      phone: '0901111113',
    },
    {
      name: 'Pham Thi D',
      email: 'user_d@greentrack.com',
      role: 'COMPANY_ADMIN',
      phone: '0901111114',
    },
    {
      name: 'Hoang Van E',
      email: 'user_e@greentrack.com',
      role: 'COMPANY_ADMIN',
      phone: '0901111115',
    },
    {
      name: 'Do Thi F',
      email: 'user_f@greentrack.com',
      role: 'COMPANY_ADMIN',
      phone: '0901111116',
    },
    {
      name: 'Ngo Van G',
      email: 'user_g@greentrack.com',
      role: 'COMPANY_ADMIN',
      phone: '0901111117',
    },
    {
      name: 'Vu Thi H',
      email: 'user_h@greentrack.com',
      role: 'COMPANY_ADMIN',
      phone: '0901111118',
    },
  ];

  for (const u of additionalUsers) {
    await prisma.user.upsert({
      where: { email: u.email },
      update: {},
      create: {
        email: u.email,
        passwordHash: hashedPassword,
        fullName: u.name,
        companyId: company.id,
        role: u.role as any,
        phone: u.phone,
        isActive: true,
      },
    });
  }
  console.log(`✅ Users: Added ${additionalUsers.length} extra users`);

  // 4. Create Multiple Facilities
  const facilityNames = [
    'Test Setup Factory (Main)',
    'North Branch Warehouse',
    'South Branch Logistics',
    'Central Office Building',
    'R&D Center',
    'Assembly Plant B',
    'Distribution Hub X',
    'Packaging Facility Y',
  ];

  const createdFacilities = [];

  for (const [index, fName] of facilityNames.entries()) {
    // Check if exists to avoid dupes if re-run
    let facility = await prisma.facility.findFirst({
      where: { name: fName, companyId: company.id },
    });

    if (!facility) {
      facility = await prisma.facility.create({
        data: {
          companyId: company.id,
          name: fName,
          capacity: `${1000 + index * 500} units/day`,
          address: `Logic Avenue ${index + 1}, Industrial Zone`,
          businessLicense: `BL-${2024000 + index}`,

          legalRepresentatives: {
            create: {
              fullName: `Manager ${String.fromCharCode(65 + index)}`,
              dateOfBirth: new Date('1985-05-20'),
              nationality: 'Vietnam',
              positionTitle: 'Plant Manager',
              contactAddress: `City ${index + 1}`,
              phone: `098765432${index}`,
              email: `manager.${index}@testcorp.com`,
            },
          },
          equipments: {
            createMany: {
              data: [
                {
                  equipmentName: 'Generator Type A',
                  brand: 'Honda',
                  capacity: '10kW',
                  fuelType: 'Diesel',
                  quantity: 2,
                },
                {
                  equipmentName: 'Forklift',
                  brand: 'Toyota',
                  capacity: '2 tons',
                  fuelType: 'Diesel',
                  quantity: 4,
                },
                {
                  equipmentName: 'Boiler System',
                  brand: 'Samsung',
                  capacity: '5000L',
                  fuelType: 'FO Oil',
                  quantity: 1,
                },
                {
                  equipmentName: 'Cooling Tower',
                  brand: 'LG',
                  capacity: '200RT',
                  quantity: 1,
                },
                {
                  equipmentName: 'Truck Fleet',
                  brand: 'Hyundai',
                  capacity: '10 tons',
                  fuelType: 'Diesel',
                  quantity: 5,
                },
              ],
            },
          },
        },
      });
      console.log(`✅ Facilities: Created ${fName}`);
    } else {
      console.log(`ℹ️  Facilities: Existing ${fName}`);
    }
    createdFacilities.push(facility);
  }

  // Pre-fetch factors for loop usage
  const doOilFactor = await prisma.fuelEmissionFactor.findFirst({
    where: { fuelType: 'Dầu DO', combustionType: 'stationary' },
  });
  const petrolFactor = await prisma.fuelEmissionFactor.findFirst({
    where: { fuelType: 'Xăng', combustionType: 'mobile' },
  });
  const elecFactor = await prisma.electricityEmissionFactor.findFirst({
    where: { country: 'VN' },
  });
  const wasteFactor = await prisma.wastewaterFactor.findFirst({
    where: { wastewaterType: 'domestic' },
  });

  // 5. Create GHG Reports & Deep Data for Each Facility
  // For the MAIN facility, we create reports for multiple years
  const mainFacility = createdFacilities[0];
  const years = [2022, 2023, 2024];

  for (const year of years) {
    const periodStart = new Date(`${year}-01-01`);
    const periodEnd = new Date(`${year}-12-31`);

    let report = await prisma.ghgReport.findFirst({
      where: { facilityId: mainFacility.id, reportYear: year },
    });

    if (!report) {
      report = await prisma.ghgReport.create({
        data: {
          facilityId: mainFacility.id,
          reportYear: year,
          periodStart,
          periodEnd,
          controlMethod: 'operation',
          description: `Full Annual Report for ${year}`,
          reportStatus: 'COMPLETED',
          // Add rich scale data
          reportScales: {
            create: {
              laborCount: 200 + (year - 2022) * 20,
              work_hours_per_shift: 8,
              shifts_per_day: 3,
              working_days_per_month: 26,
              facilityAreaM2: 5000 + (year - 2022) * 500,
              boundaryMethod: 'OPERATIONAL_CONTROL',
              productOutputs: {
                createMany: {
                  data: [
                    {
                      sortOrder: 1,
                      productName: 'Main Product X',
                      unit: 'pcs',
                      outputAmount: 100000 + year * 1000,
                    },
                    {
                      sortOrder: 2,
                      productName: 'Secondary Product Y',
                      unit: 'pcs',
                      outputAmount: 50000,
                    },
                    {
                      sortOrder: 3,
                      productName: 'ByProduct Z',
                      unit: 'kg',
                      outputAmount: 20000,
                    },
                  ],
                },
              },
            },
          },
          reportConstructionItems: {
            createMany: {
              data: [
                { sortOrder: 1, itemName: 'Factory Block A', areaM2: 2000 },
                { sortOrder: 2, itemName: 'Factory Block B', areaM2: 2000 },
                { sortOrder: 3, itemName: 'Warehouse', areaM2: 1000 },
                { sortOrder: 4, itemName: 'Office Building', areaM2: 500 },
                { sortOrder: 5, itemName: 'Canteen', areaM2: 300 },
              ],
            },
          },
        },
      });
      console.log(`✅ Reports: Created Main Report ${year} (ID: ${report.id})`);
    } else {
      console.log(
        `ℹ️  Reports: Using Existing Main Report ${year} (ID: ${report.id})`,
      );
    }

    // --- Inject MASSIVE data for Main Report ---

    // 5.1 Stationary Combustion (12 months data)
    if (doOilFactor) {
      const stationaryData = [];
      for (let m = 1; m <= 12; m++) {
        stationaryData.push({
          ghgReportId: report.id,
          fuelEmissionFactorId: doOilFactor.id,
          amount: 1000 + m * 100 + Math.random() * 500,
          unit: 'Lít',
          dataSource: 'Meter Reading',
          density: doOilFactor.density,
          nvc: doOilFactor.nvc,
          efCo2: doOilFactor.efCo2,
          efCh4: doOilFactor.efCh4,
          efN2o: doOilFactor.efN2o,
          gwpCh4: doOilFactor.gwpCh4 || 27.9,
          gwpN2o: doOilFactor.gwpN2o || 273,
          mass: 1.5, // Simplified
          energyConsumed: 200,
          emissionCo2: 50 + m,
          emissionCh4: 0.1,
          emissionN2o: 0.05,
          emissionCo2e: 55 + m,
        });
      }
      await prisma.scope1StationaryCombustion.createMany({
        data: stationaryData,
      });
    }

    // 5.2 Mobile Combustion (Multiple vehicles, 12 months)
    if (petrolFactor) {
      const mobileData = [];
      for (let v = 1; v <= 5; v++) {
        // 5 Vehicles
        for (let m = 1; m <= 12; m += 2) {
          // Every 2 months
          mobileData.push({
            ghgReportId: report.id,
            fuelEmissionFactorId: petrolFactor.id,
            amount: 200 + Math.random() * 100,
            unit: 'Lít',
            dataSource: `Vehicle Logbook V-${v}`,
            density: petrolFactor.density,
            nvc: petrolFactor.nvc,
            efCo2: petrolFactor.efCo2,
            efCh4: petrolFactor.efCh4,
            efN2o: petrolFactor.efN2o,
            gwpCh4: petrolFactor.gwpCh4 || 27.9,
            gwpN2o: petrolFactor.gwpN2o || 273,
            mass: 0.5,
            energyConsumed: 50,
            emissionCo2: 12,
            emissionCh4: 0.02,
            emissionN2o: 0.01,
            emissionCo2e: 13,
          });
        }
      }
      await prisma.scope1MobileCombustion.createMany({ data: mobileData });
    }

    // 5.3 Electricity (Full 12 months)
    if (elecFactor) {
      const elecData = [];
      for (let m = 1; m <= 12; m++) {
        const kwh = 15000 + m * 500 + Math.random() * 2000;
        elecData.push({
          ghgReportId: report.id,
          electricityFactorId: elecFactor.id,
          month: m,
          electricityAmount: kwh,
          unit: 'kWh',
          dataSource: `EVN Bill Month ${m}`,
          efCo2PerKwh: elecFactor.efCo2PerKwh,
          emissionCo2e: (kwh / 1000) * Number(elecFactor.efCo2PerKwh),
        });
      }
      await prisma.scope2ElectricityEmission.createMany({ data: elecData });
    }

    // 5.4 Scope 3 (Diverse categories)
    const scope3Data = [
      { category: 'CAT3_TRANSPORT', itemName: 'Employee Commuting', val: 50 },
      {
        category: 'CAT3_TRANSPORT',
        itemName: 'Business Travel (Air)',
        val: 25,
      },
      {
        category: 'CAT3_TRANSPORT',
        itemName: 'Business Travel (Taxi)',
        val: 5,
      },
      { category: 'CAT4_EXTERNAL_USE', itemName: 'Purchased Paper', val: 12 },
      { category: 'CAT4_EXTERNAL_USE', itemName: 'Purchased Water', val: 3 },
      { category: 'CAT4_EXTERNAL_USE', itemName: 'IT Equipment', val: 15 },
      {
        category: 'CAT5_ORG_PRODUCTS',
        itemName: 'Waste Treatment by 3rd Party',
        val: 8,
      },
      { category: 'CAT6_OTHER', itemName: 'Leased Assets', val: 30 },
    ];

    await prisma.scope3IndirectEmission.createMany({
      data: scope3Data.map((d) => ({
        ghgReportId: report.id,
        category: d.category as any,
        itemName: d.itemName,
        emissionValue: d.val + Math.random() * 5,
        unit: 'tCO2e',
        dataSource: 'Estimation',
      })),
    });

    console.log(`   -> 🔥 Injected massive data for Report ${year}`);
  }

  // 6. Create reports for OTHER facilities (just 2024)
  for (let i = 1; i < createdFacilities.length; i++) {
    // Skip main facility
    const f = createdFacilities[i];
    const year = 2024;

    let report = await prisma.ghgReport.findFirst({
      where: { facilityId: f.id, reportYear: year },
    });

    if (!report) {
      report = await prisma.ghgReport.create({
        data: {
          facilityId: f.id,
          reportYear: year,
          periodStart: new Date(`${year}-01-01`),
          periodEnd: new Date(`${year}-12-31`),
          controlMethod: 'operation',
          description: `Operational Report ${year}`,
          reportStatus: 'COMPLETED',
          reportScales: {
            create: {
              laborCount: 50 + Math.random() * 50,
              facilityAreaM2: 1000 + Math.random() * 2000,
              boundaryMethod: 'OPERATIONAL_CONTROL',
            },
          },
        },
      });

      // Add some basic electricity data
      if (elecFactor) {
        const elecData = [];
        for (let m = 1; m <= 12; m++) {
          elecData.push({
            ghgReportId: report.id,
            electricityFactorId: elecFactor.id,
            month: m,
            electricityAmount: 5000 + Math.random() * 1000,
            unit: 'kWh',
            dataSource: 'EVN',
            efCo2PerKwh: elecFactor.efCo2PerKwh,
            emissionCo2e: 4, // dummy
          });
        }
        await prisma.scope2ElectricityEmission.createMany({ data: elecData });
      }
      console.log(`   -> Created Basic Report for Facility: ${f.name}`);
    }
  }

  console.log('\n🎉 MASSIVE SEEDING COMPLETED!');
  console.log(`Company: Green Test Corp`);
  console.log(`User: ${adminEmail} / Password123!`);
  console.log('Login now to see a fully populated dashboard!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
