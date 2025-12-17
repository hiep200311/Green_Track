-- AlterTable
ALTER TABLE `company_emission_categories` MODIFY `category_code` VARCHAR(50) NULL;

-- Update existing S3_INDIRECT to have NULL categoryCode
UPDATE `company_emission_categories` 
SET `category_code` = NULL 
WHERE `scope` = 'SCOPE3' AND `category_code` = 'S3_INDIRECT';
