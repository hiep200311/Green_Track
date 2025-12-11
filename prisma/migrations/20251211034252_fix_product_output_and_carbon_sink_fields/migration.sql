/*
  Warnings:

  - You are about to drop the column `absorption_rate` on the `scale_carbon_sinks` table. All the data in the column will be lost.
  - You are about to drop the column `has_absorption` on the `scale_carbon_sinks` table. All the data in the column will be lost.
  - You are about to drop the column `sort_order` on the `scale_carbon_sinks` table. All the data in the column will be lost.
  - You are about to alter the column `absorption_tco2` on the `scale_carbon_sinks` table. The data in that column could be lost. The data in that column will be cast from `Decimal(15,4)` to `Decimal(12,4)`.
  - You are about to drop the column `quantity` on the `scale_product_outputs` table. All the data in the column will be lost.
  - Added the required column `output_amount` to the `scale_product_outputs` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE `scale_carbon_sinks` DROP COLUMN `absorption_rate`,
    DROP COLUMN `has_absorption`,
    DROP COLUMN `sort_order`,
    ADD COLUMN `absorption_factor` DECIMAL(10, 4) NOT NULL DEFAULT 2.0,
    ADD COLUMN `has_condition` BOOLEAN NOT NULL DEFAULT false,
    MODIFY `absorption_tco2` DECIMAL(12, 4) NULL;

-- AlterTable
ALTER TABLE `scale_product_outputs` DROP COLUMN `quantity`,
    ADD COLUMN `output_amount` DECIMAL(18, 4) NOT NULL;
