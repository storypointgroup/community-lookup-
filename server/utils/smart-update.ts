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
      
      if (existingResult.rows.length === 0) {
        // NEW COMMUNITY - Add it
        await pool.query(`
          INSERT INTO communities (
            name, address, city, state, zip_code, timezone, phone_number, whereabouts,
            opening_date, community_type, pricing_data, square_footage_data,
            specialist_name
          ) VALUES (
            $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13
          )
        `, [
          community.name || '', 
          community.address || '', 
          addressParts.city, 
          addressParts.state, 
          addressParts.zipCode, 
          community.timezone,
          community.phoneNumber, 
          community.whereabouts, 
          community.openingDate?.toString(),
          community.communityType, 
          community.pricing ? JSON.stringify(community.pricing) : null, 
          community.squareFootage ? JSON.stringify(community.squareFootage) : null,
          community.specialistName
        ]);
        
        addedCount++;
        console.log(`➕ Added new community: ${community.name}`);
        
      } else {
        // EXISTING COMMUNITY - Check if data has changed
        const existing = existingResult.rows[0];
        
        // Simple check for pricing data changes (most common update)
        const pricingDataString = community.pricing ? JSON.stringify(community.pricing) : null;
        const existingPricingString = existing.pricing_data ? JSON.stringify(existing.pricing_data) : null;
        
        if (pricingDataString !== existingPricingString || 
            existing.specialist_name !== community.specialistName ||
            existing.phone_number !== community.phoneNumber) {
          
          // UPDATE - Data has changed
          await pool.query(`
            UPDATE communities SET
              name = $1, city = $2, state = $3, zip_code = $4, timezone = $5,
              phone_number = $6, whereabouts = $7, opening_date = $8, community_type = $9,
              pricing_data = $10, square_footage_data = $11,
              specialist_name = $12, updated_at = CURRENT_TIMESTAMP
            WHERE address = $13
          `, [
            community.name || '',
            addressParts.city, 
            addressParts.state, 
            addressParts.zipCode, 
            community.timezone,
            community.phoneNumber,
            community.whereabouts, 
            community.openingDate?.toString(), 
            community.communityType,
            pricingDataString, 
            community.squareFootage ? JSON.stringify(community.squareFootage) : null,
            community.specialistName, 
            community.address
          ]);
          
          updatedCount++;
          console.log(`🔄 Updated community: ${community.name} (data changed)`);
          
        } else {
          // SKIP - No changes detected
          unchangedCount++;
          console.log(`⏭️  Skipped community: ${community.name} (no changes)`);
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
      
      await pool.query(`
        INSERT INTO communities (
          name, address, city, state, zip_code, timezone, phone_number, whereabouts,
          opening_date, community_type, pricing_data, square_footage_data,
          specialist_name
        ) VALUES (
          $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13
        )
      `, [
        community.name || '', 
        community.address || '', 
        addressParts.city, 
        addressParts.state, 
        addressParts.zipCode, 
        community.timezone,
        community.phoneNumber, 
        community.whereabouts, 
        community.openingDate?.toString(),
        community.communityType, 
        community.pricing ? JSON.stringify(community.pricing) : null, 
        community.squareFootage ? JSON.stringify(community.squareFootage) : null,
        community.specialistName
      ]);
      
      importedCount++;
      console.log(`✓ Imported community: ${community.name}`);
      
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