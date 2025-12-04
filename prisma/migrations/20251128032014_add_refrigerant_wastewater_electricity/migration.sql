-- CreateTable
CREATE TABLE `refrigerant_factors` (
    `id` BIGINT NOT NULL AUTO_INCREMENT,
    `refrigerant_type` VARCHAR(50) NOT NULL,
    `gwp` DECIMAL(20, 6) NOT NULL,
    `hscd` DECIMAL(20, 6) NOT NULL,
    `country` VARCHAR(50) NULL,
    `year` INTEGER NULL,
    `source` TEXT NULL,
    `is_active` BOOLEAN NOT NULL DEFAULT true,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `scope1_refrigerant_leakage` (
    `id` BIGINT NOT NULL AUTO_INCREMENT,
    `ghg_report_id` BIGINT NOT NULL,
    `refrigerant_factor_id` BIGINT NULL,
    `month` INTEGER NOT NULL,
    `source_name` VARCHAR(255) NULL,
    `refrigerant_type` VARCHAR(50) NOT NULL,
    `recharge_amount` DECIMAL(20, 4) NOT NULL,
    `equipment_count` INTEGER NULL,
    `data_source` VARCHAR(100) NULL,
    `gwp` DECIMAL(20, 6) NULL,
    `hscd` DECIMAL(20, 6) NULL,
    `emission_co2e` DECIMAL(20, 6) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `wastewater_factors` (
    `id` BIGINT NOT NULL AUTO_INCREMENT,
    `wastewater_type` VARCHAR(100) NOT NULL,
    `water_per_emp_day` DECIMAL(20, 6) NOT NULL,
    `ef_co2e_per_m3` DECIMAL(20, 6) NOT NULL,
    `country` VARCHAR(50) NULL,
    `year` INTEGER NULL,
    `source` TEXT NULL,
    `is_active` BOOLEAN NOT NULL DEFAULT true,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `domestic_wastewater_emissions` (
    `id` BIGINT NOT NULL AUTO_INCREMENT,
    `ghg_report_id` BIGINT NOT NULL,
    `wastewater_factor_id` BIGINT NULL,
    `month` INTEGER NOT NULL,
    `working_days` INTEGER NOT NULL,
    `employee_count` INTEGER NOT NULL,
    `data_source` VARCHAR(100) NULL,
    `water_per_emp_day` DECIMAL(20, 6) NULL,
    `ef_co2e_per_m3` DECIMAL(20, 6) NULL,
    `wastewater_volume` DECIMAL(20, 6) NULL,
    `emission_co2e` DECIMAL(20, 6) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `electricity_emission_factors` (
    `id` BIGINT NOT NULL AUTO_INCREMENT,
    `country` VARCHAR(50) NOT NULL,
    `region` VARCHAR(50) NULL,
    `year` INTEGER NOT NULL,
    `ef_co2_per_kwh` DECIMAL(20, 6) NOT NULL,
    `unit_type` VARCHAR(20) NULL,
    `source` TEXT NULL,
    `is_active` BOOLEAN NOT NULL DEFAULT true,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `scope2_electricity_emissions` (
    `id` BIGINT NOT NULL AUTO_INCREMENT,
    `ghg_report_id` BIGINT NOT NULL,
    `electricity_factor_id` BIGINT NULL,
    `month` INTEGER NOT NULL,
    `electricity_amount` DECIMAL(20, 4) NOT NULL,
    `unit` VARCHAR(20) NOT NULL,
    `data_source` VARCHAR(100) NULL,
    `ef_co2_per_kwh` DECIMAL(20, 6) NULL,
    `emission_co2e` DECIMAL(20, 6) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `scope1_refrigerant_leakage` ADD CONSTRAINT `scope1_refrigerant_leakage_ghg_report_id_fkey` FOREIGN KEY (`ghg_report_id`) REFERENCES `ghg_reports`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `scope1_refrigerant_leakage` ADD CONSTRAINT `scope1_refrigerant_leakage_refrigerant_factor_id_fkey` FOREIGN KEY (`refrigerant_factor_id`) REFERENCES `refrigerant_factors`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `domestic_wastewater_emissions` ADD CONSTRAINT `domestic_wastewater_emissions_ghg_report_id_fkey` FOREIGN KEY (`ghg_report_id`) REFERENCES `ghg_reports`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `domestic_wastewater_emissions` ADD CONSTRAINT `domestic_wastewater_emissions_wastewater_factor_id_fkey` FOREIGN KEY (`wastewater_factor_id`) REFERENCES `wastewater_factors`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `scope2_electricity_emissions` ADD CONSTRAINT `scope2_electricity_emissions_ghg_report_id_fkey` FOREIGN KEY (`ghg_report_id`) REFERENCES `ghg_reports`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `scope2_electricity_emissions` ADD CONSTRAINT `scope2_electricity_emissions_electricity_factor_id_fkey` FOREIGN KEY (`electricity_factor_id`) REFERENCES `electricity_emission_factors`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
