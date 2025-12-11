-- CreateTable
CREATE TABLE `scale_product_outputs` (
    `id` BIGINT NOT NULL AUTO_INCREMENT,
    `report_scale_id` BIGINT NOT NULL,
    `sort_order` INTEGER NOT NULL,
    `product_name` VARCHAR(255) NOT NULL,
    `unit` VARCHAR(50) NOT NULL,
    `quantity` DECIMAL(20, 3) NOT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `scale_carbon_sinks` (
    `id` BIGINT NOT NULL AUTO_INCREMENT,
    `report_scale_id` BIGINT NOT NULL,
    `sort_order` INTEGER NOT NULL,
    `sink_type` VARCHAR(100) NOT NULL,
    `has_absorption` BOOLEAN NOT NULL DEFAULT false,
    `area_ha` DECIMAL(12, 4) NULL,
    `absorption_rate` DECIMAL(10, 4) NOT NULL DEFAULT 2.26,
    `absorption_tco2` DECIMAL(15, 4) NULL,
    `notes` TEXT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `scale_product_outputs` ADD CONSTRAINT `scale_product_outputs_report_scale_id_fkey` FOREIGN KEY (`report_scale_id`) REFERENCES `report_scales`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `scale_carbon_sinks` ADD CONSTRAINT `scale_carbon_sinks_report_scale_id_fkey` FOREIGN KEY (`report_scale_id`) REFERENCES `report_scales`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
