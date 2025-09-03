import fs from 'fs';
import { Pool, neonConfig } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-serverless';
import ws from 'ws';

// Initialize database connection
neonConfig.webSocketConstructor = ws;
const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const db = drizzle({ client: pool });

// Import the parsed data
const communities = JSON.parse(fs.readFileSync('./parsed-communities.json', 'utf8'));
const specialists = JSON.parse(fs.readFileSync('./parsed-specialists.json', 'utf8'));

console.log(`Importing ${communities.length} communities and ${specialists.length} specialists...`);

// Parse address into city, state components
function parseAddress(address) {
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

// Import communities
async function importCommunities() {
  for (const community of communities) {
    try {
      const addressParts = parseAddress(community.address);
      
      // Map the comprehensive data to database structure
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
        
        // Unit counts
        independentCount: community.ilCount?.toString(),
        enhancedCount: community.elCount?.toString(), 
        assistedCount: community.alCount?.toString(),
        memoryCareCount: community.mcCount?.toString(),
        villasCount: community.aaCount?.toString(),
        totalHomes: community.unitCount?.toString(),
        
        // Building details
        numberOfElevators: community.elevators?.toString(),
        buildingLayout: `${community.numberOfFloors || 1} floor(s)`,
        
        // Amenities and services from the data
        emergencyResponsePendant: community.emergencyResponsePendant,
        fullKitchen: community.fullKitchen,
        kitchenette: community.kitchenette,
        allMealsIncluded: community.allMealsIncluded,
        additionalMealPlan: community.additionalMealPlan,
        laundryInUnit: community.laundryInUnit,
        laundryServicesIncluded: community.laundryServicesIncluded,
        shuttleAvailable: community.shuttle,
        smokingAllowed: community.smoking,
        balconyPatio: community.balconyOrPatio,
        privateDutyHomeCare: community.privateDutyHomeCare,
        skilledHomeCareTherapy: community.skilledHomeCareTherapy,
        leasingTerms: community.leasingTerms,
        
        // Store complex pricing and square footage as JSON
        pricingData: JSON.stringify(community.pricing),
        squareFootageData: JSON.stringify(community.squareFootage),
        feesData: JSON.stringify(community.fees),
        
        // Additional fields
        communityType: community.communityType,
        medicaidAccepted: community.medicaid === 'Yes' || community.medicaid?.includes('Yes'),
        specialistName: community.specialistName
      };
      
      // Insert community using raw SQL since we need to handle the complex data structure
      const result = await pool.query(`
        INSERT INTO communities (
          name, address, city, state, zip_code, timezone, phone_number, whereabouts, opening_date,
          independent_count, enhanced_count, assisted_count, memory_care_count, villas_count, total_homes,
          number_of_elevators, building_layout, emergency_response_pendant, full_kitchen, kitchenette,
          all_meals_included, additional_meal_plan, laundry_in_unit, laundry_services_included,
          shuttle_available, smoking_allowed, balcony_patio, private_duty_home_care, skilled_home_care_therapy,
          leasing_terms, pricing_data, square_footage_data, fees_data, community_type, medicaid_accepted, specialist_name
        ) VALUES (
          $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, 
          $11, $12, $13, $14, $15, $16, $17, $18, $19, $20,
          $21, $22, $23, $24, $25, $26, $27, $28, $29, $30,
          $31, $32, $33, $34, $35, $36
        ) RETURNING id
      `, [
        communityData.name, communityData.address, communityData.city, communityData.state, communityData.zipCode,
        communityData.timezone, communityData.phoneNumber, communityData.whereabouts, communityData.openingDate,
        communityData.independentCount, communityData.enhancedCount, communityData.assistedCount, 
        communityData.memoryCareCount, communityData.villasCount, communityData.totalHomes,
        communityData.numberOfElevators, communityData.buildingLayout, communityData.emergencyResponsePendant,
        communityData.fullKitchen, communityData.kitchenette, communityData.allMealsIncluded,
        communityData.additionalMealPlan, communityData.laundryInUnit, communityData.laundryServicesIncluded,
        communityData.shuttleAvailable, communityData.smokingAllowed, communityData.balconyPatio,
        communityData.privateDutyHomeCare, communityData.skilledHomeCareTherapy, communityData.leasingTerms,
        communityData.pricingData, communityData.squareFootageData, communityData.feesData,
        communityData.communityType, communityData.medicaidAccepted, communityData.specialistName
      ]);
      
      console.log(`✓ Imported community: ${community.name}`);
    } catch (error) {
      console.error(`Error importing community ${community.name}:`, error.message);
    }
  }
}

// Import specialists  
async function importSpecialists() {
  for (const specialist of specialists) {
    try {
      if (!specialist.name) continue;
      
      const result = await pool.query(`
        INSERT INTO specialists (name, assigned_communities, service_address, phone)
        VALUES ($1, $2, $3, $4) RETURNING id
      `, [
        specialist.name,
        JSON.stringify(specialist.assignedCommunities.filter(c => c !== null)),
        specialist.serviceAddress,
        specialist.phone
      ]);
      
      console.log(`✓ Imported specialist: ${specialist.name}`);
    } catch (error) {
      console.error(`Error importing specialist ${specialist.name}:`, error.message);
    }
  }
}

// Add new columns to communities table to support the comprehensive data
async function updateDatabaseSchema() {
  try {
    console.log('Updating database schema...');
    
    const alterCommands = [
      'ALTER TABLE communities ADD COLUMN IF NOT EXISTS pricing_data JSONB',
      'ALTER TABLE communities ADD COLUMN IF NOT EXISTS square_footage_data JSONB', 
      'ALTER TABLE communities ADD COLUMN IF NOT EXISTS fees_data JSONB',
      'ALTER TABLE communities ADD COLUMN IF NOT EXISTS community_type TEXT',
      'ALTER TABLE communities ADD COLUMN IF NOT EXISTS medicaid_accepted BOOLEAN',
      'ALTER TABLE communities ADD COLUMN IF NOT EXISTS specialist_name TEXT',
      'ALTER TABLE communities ADD COLUMN IF NOT EXISTS all_meals_included TEXT',
      'ALTER TABLE communities ADD COLUMN IF NOT EXISTS additional_meal_plan TEXT',
      'ALTER TABLE communities ADD COLUMN IF NOT EXISTS laundry_services_included TEXT',
      'ALTER TABLE communities ADD COLUMN IF NOT EXISTS private_duty_home_care TEXT',
      'ALTER TABLE communities ADD COLUMN IF NOT EXISTS skilled_home_care_therapy TEXT',
      'ALTER TABLE communities ADD COLUMN IF NOT EXISTS leasing_terms TEXT',
      'ALTER TABLE communities ADD COLUMN IF NOT EXISTS emergency_response_pendant TEXT',
      'ALTER TABLE communities ADD COLUMN IF NOT EXISTS full_kitchen TEXT',
      'ALTER TABLE communities ADD COLUMN IF NOT EXISTS kitchenette TEXT'
    ];
    
    for (const command of alterCommands) {
      await pool.query(command);
    }
    
    console.log('✓ Database schema updated');
  } catch (error) {
    console.error('Error updating schema:', error.message);
  }
}

// Run the import
async function runImport() {
  try {
    await updateDatabaseSchema();
    await importCommunities();
    await importSpecialists();
    console.log('\n🎉 Data import completed successfully!');
    await pool.end();
  } catch (error) {
    console.error('Import failed:', error);
    await pool.end();
    process.exit(1);
  }
}

runImport();