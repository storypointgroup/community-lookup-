import { Pool } from '@neondatabase/serverless';
import { parseCommunityCSV } from './csv-parser';
import { normalizeCommunityData } from './data-normalizer';

interface UpdateResult {
  added: number;
  updated: number;
  unchanged: number;
  total: number;
  summary: string;
}

// Parse address into city, state components
function parseAddress(address?: string) {
  if (!address) return { city: '', state: '', zipCode: '' };
  
  const parts = address.split(',').map(s => s.trim());
  if (parts.length >= 2) {
    const lastPart = parts[parts.length - 1];
    const stateZipMatch = lastPart.match(/([A-Z]{2})\s+(\d{5})/);
    
    if (stateZipMatch) {
      return {
        city: parts[parts.length - 2] || '',
        state: stateZipMatch[1],
        zipCode: stateZipMatch[2]
      };
    }
  }
  
  return { city: '', state: '', zipCode: '' };
}

// Compare two objects to detect changes
function hasChanged(existing: any, newData: any, fieldsToCheck: string[]): boolean {
  for (const field of fieldsToCheck) {
    const existingValue = JSON.stringify(existing[field]);
    const newValue = JSON.stringify(newData[field]);
    if (existingValue !== newValue) {
      return true;
    }
  }
  return false;
}

export async function incrementalUpdateCommunities(
  pool: Pool, 
  csvContent: string
): Promise<UpdateResult> {
  console.log('🔄 Starting INCREMENTAL COMMUNITY UPDATE...');
  
  const rawCommunities = parseCommunityCSV(csvContent);
  const communities = normalizeCommunityData(rawCommunities);
  
  let addedCount = 0;
  let updatedCount = 0;
  let unchangedCount = 0;
  
  for (const community of communities) {
    try {
      const addressParts = parseAddress(community.address);
      
      // Check if community exists (match by address as unique identifier)
      const existingResult = await pool.query(
        'SELECT * FROM communities WHERE address = $1',
        [community.address]
      );
      
      const communityData = {
        name: community.name || '',
        address: community.address || '',
        city: addressParts.city,
        state: addressParts.state,
        zipCode: addressParts.zipCode,
        timezone: community.timezone,
        phoneNumber: community.phone,
        whereabouts: community.whereabouts,
        openingDate: community.opened?.toString(),
        communityType: community.communityType,
        
        // Pricing data (this is what usually changes)
        pricingData: community.pricing ? JSON.stringify(community.pricing) : null,
        
        // Square footage data
        squareFootageData: community.squareFootage ? JSON.stringify(community.squareFootage) : null,
        
        // Fees (these might change) - access from fees object
        communityFee: community.fees?.communityFee?.toString(),
        secondPersonFee: community.fees?.secondPersonFee?.toString(),
        petFee: community.fees?.petFee?.toString(),
        garageFee: community.fees?.garageFee?.toString(),
        
        // Unit counts
        independentCount: community.unitCounts?.ilCount?.toString(),
        enhancedCount: community.unitCounts?.elCount?.toString(), 
        assistedCount: community.unitCounts?.alCount?.toString(),
        memoryCareCount: community.unitCounts?.mcCount?.toString(),
        villasCount: community.unitCounts?.aaCount?.toString(),
        totalHomes: community.unitCounts?.unitCount?.toString(),
        
        // Specialist assignment
        specialistName: community.specialistName,
      };
      
      if (existingResult.rows.length === 0) {
        // NEW COMMUNITY - Add it
        await pool.query(`
          INSERT INTO communities (
            name, address, city, state, zip_code, timezone, phone_number, whereabouts,
            opening_date, community_type, pricing_data, square_footage_data,
            community_fee, second_person_fee, pet_fee, garage_fee,
            independent_count, enhanced_count, assisted_count, memory_care_count,
            villas_count, total_homes, specialist_name
          ) VALUES (
            $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16,
            $17, $18, $19, $20, $21, $22, $23
          )
        `, [
          communityData.name, communityData.address, communityData.city, 
          communityData.state, communityData.zipCode, communityData.timezone,
          communityData.phoneNumber, communityData.whereabouts, communityData.openingDate,
          communityData.communityType, communityData.pricingData, communityData.squareFootageData,
          communityData.communityFee, communityData.secondPersonFee, communityData.petFee,
          communityData.garageFee, communityData.independentCount, communityData.enhancedCount,
          communityData.assistedCount, communityData.memoryCareCount, communityData.villasCount,
          communityData.totalHomes, communityData.specialistName
        ]);
        
        addedCount++;
        console.log(`➕ Added new community: ${communityData.name}`);
        
      } else {
        // EXISTING COMMUNITY - Check if data has changed
        const existing = existingResult.rows[0];
        
        // Check key fields that typically change: pricing, fees, unit counts
        const fieldsToCheck = [
          'pricing_data', 'community_fee', 'second_person_fee', 'pet_fee', 'garage_fee',
          'independent_count', 'assisted_count', 'memory_care_count', 'specialist_name'
        ];
        
        const dataChanged = hasChanged(existing, {
          pricing_data: communityData.pricingData,
          community_fee: communityData.communityFee,
          second_person_fee: communityData.secondPersonFee,
          pet_fee: communityData.petFee,
          garage_fee: communityData.garageFee,
          independent_count: communityData.independentCount,
          assisted_count: communityData.assistedCount,
          memory_care_count: communityData.memoryCareCount,
          specialist_name: communityData.specialistName
        }, fieldsToCheck);
        
        if (dataChanged) {
          // UPDATE - Data has changed
          await pool.query(`
            UPDATE communities SET
              name = $1, city = $2, state = $3, zip_code = $4, timezone = $5,
              phone_number = $6, whereabouts = $7, opening_date = $8, community_type = $9,
              pricing_data = $10, square_footage_data = $11, community_fee = $12,
              second_person_fee = $13, pet_fee = $14, garage_fee = $15,
              independent_count = $16, enhanced_count = $17, assisted_count = $18,
              memory_care_count = $19, villas_count = $20, total_homes = $21,
              specialist_name = $22, updated_at = CURRENT_TIMESTAMP
            WHERE address = $23
          `, [
            communityData.name, communityData.city, communityData.state, 
            communityData.zipCode, communityData.timezone, communityData.phoneNumber,
            communityData.whereabouts, communityData.openingDate, communityData.communityType,
            communityData.pricingData, communityData.squareFootageData, communityData.communityFee,
            communityData.secondPersonFee, communityData.petFee, communityData.garageFee,
            communityData.independentCount, communityData.enhancedCount, communityData.assistedCount,
            communityData.memoryCareCount, communityData.villasCount, communityData.totalHomes,
            communityData.specialistName, communityData.address
          ]);
          
          updatedCount++;
          console.log(`🔄 Updated community: ${communityData.name} (data changed)`);
          
        } else {
          // SKIP - No changes detected
          unchangedCount++;
          console.log(`⏭️  Skipped community: ${communityData.name} (no changes)`);
        }
      }
      
    } catch (error) {
      console.error(`❌ Error processing community ${community.name}:`, error);
    }
  }
  
  const summary = `${addedCount} added, ${updatedCount} updated, ${unchangedCount} unchanged`;
  
  console.log(`\n📊 INCREMENTAL UPDATE SUMMARY:`);
  console.log(`   • ${addedCount} communities added`); 
  console.log(`   • ${updatedCount} communities updated`);
  console.log(`   • ${unchangedCount} communities unchanged`);
  console.log(`   • Total processed: ${communities.length}`);
  
  return {
    added: addedCount,
    updated: updatedCount,
    unchanged: unchangedCount,
    total: communities.length,
    summary
  };
}

export async function fullReplacementCommunities(
  pool: Pool, 
  csvContent: string
): Promise<UpdateResult> {
  console.log('🔄 Starting FULL REPLACEMENT...');
  
  // Clear existing data
  await pool.query('DELETE FROM communities');
  console.log('✅ Cleared existing communities');
  
  const rawCommunities = parseCommunityCSV(csvContent);
  const communities = normalizeCommunityData(rawCommunities);
  
  let importedCount = 0;
  
  for (const community of communities) {
    try {
      const addressParts = parseAddress(community.address);
      
      const communityData = {
        name: community.name || '',
        address: community.address || '',
        city: addressParts.city,
        state: addressParts.state,
        zipCode: addressParts.zipCode,
        timezone: community.timezone,
        phoneNumber: community.phone,
        whereabouts: community.whereabouts,
        openingDate: community.opened?.toString(),
        communityType: community.communityType,
        pricingData: community.pricing ? JSON.stringify(community.pricing) : null,
        squareFootageData: community.squareFootage ? JSON.stringify(community.squareFootage) : null,
        communityFee: community.fees?.communityFee?.toString(),
        secondPersonFee: community.fees?.secondPersonFee?.toString(),
        petFee: community.fees?.petFee?.toString(),
        garageFee: community.fees?.garageFee?.toString(),
        independentCount: community.unitCounts?.ilCount?.toString(),
        enhancedCount: community.unitCounts?.elCount?.toString(), 
        assistedCount: community.unitCounts?.alCount?.toString(),
        memoryCareCount: community.unitCounts?.mcCount?.toString(),
        villasCount: community.unitCounts?.aaCount?.toString(),
        totalHomes: community.unitCounts?.unitCount?.toString(),
        specialistName: community.specialistName,
      };
      
      await pool.query(`
        INSERT INTO communities (
          name, address, city, state, zip_code, timezone, phone_number, whereabouts,
          opening_date, community_type, pricing_data, square_footage_data,
          community_fee, second_person_fee, pet_fee, garage_fee,
          independent_count, enhanced_count, assisted_count, memory_care_count,
          villas_count, total_homes, specialist_name
        ) VALUES (
          $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16,
          $17, $18, $19, $20, $21, $22, $23
        )
      `, [
        communityData.name, communityData.address, communityData.city, 
        communityData.state, communityData.zipCode, communityData.timezone,
        communityData.phoneNumber, communityData.whereabouts, communityData.openingDate,
        communityData.communityType, communityData.pricingData, communityData.squareFootageData,
        communityData.communityFee, communityData.secondPersonFee, communityData.petFee,
        communityData.garageFee, communityData.independentCount, communityData.enhancedCount,
        communityData.assistedCount, communityData.memoryCareCount, communityData.villasCount,
        communityData.totalHomes, communityData.specialistName
      ]);
      
      importedCount++;
      console.log(`✓ Imported community: ${communityData.name}`);
      
    } catch (error) {
      console.error(`❌ Error importing community ${community.name}:`, error);
    }
  }
  
  const summary = `All data replaced - ${importedCount} communities imported`;
  
  console.log(`\n📊 FULL REPLACEMENT SUMMARY:`);
  console.log(`   • All existing data cleared`);
  console.log(`   • ${importedCount} communities imported`);
  
  return {
    added: importedCount,
    updated: 0,
    unchanged: 0,
    total: communities.length,
    summary
  };
}