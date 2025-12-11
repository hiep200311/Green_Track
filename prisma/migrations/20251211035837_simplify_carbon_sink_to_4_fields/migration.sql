/*
  Warnings:

  - You are about to drop the column `has_condition` on the `scale_carbon_sinks` table. All the data in the column will be lost.
  - You are about to drop the column `notes` on the `scale_carbon_sinks` table. All the data in the column will be lost.
  - You are about to drop the column `sink_type` on the `scale_carbon_sinks` table. All the data in the column will be lost.
  - Made the column `area_ha` on table `scale_carbon_sinks` required. This step will fail if there are existing NULL values in that column.
  - Made the column `absorption_tco2` on table `scale_carbon_sinks` required. This step will fail if there are existing NULL values in that column.

*/
-- AlterTable
ALTER TABLE `scale_carbon_sinks` DROP COLUMN `has_condition`,
    DROP COLUMN `notes`,
    DROP COLUMN `sink_type`,
    ADD COLUMN `is_displayed` BOOLEAN NOT NULL DEFAULT true,
    MODIFY `area_ha` DECIMAL(12, 4) NOT NULL,
    MODIFY `absorption_tco2` DECIMAL(12, 4) NOT NULL;
