import { Router } from 'express';
import { db } from '../db';
import { communities } from '../../shared/schema';
import { eq } from 'drizzle-orm';

const router = Router();

async function geocodeAddress(address: string, apiKey: string) {
  const encodedAddress = encodeURIComponent(address);
  const url = `https://maps.googleapis.com/maps/api/geocode/json?address=${encodedAddress}&key=${apiKey}`;
  
  try {
    const response = await fetch(url);
    const data = await response.json();
    
    if (data.status === 'OK' && data.results.length > 0) {
      const { lat, lng } = data.results[0].geometry.location;
      return { latitude: lat, longitude: lng };
    } else {
      console.warn(`Geocoding failed for ${address}: ${data.status}`);
      return null;
    }
  } catch (error) {
    console.error(`Error geocoding ${address}:`, error);
    return null;
  }
}

router.post('/geocode-all', async (req, res) => {
  const apiKey = process.env.GOOGLE_MAPS_API_KEY;
  
  if (!apiKey) {
    return res.status(400).json({ error: 'Google Maps API key not configured' });
  }

  try {
    console.log('Starting geocoding process...');
    
    // Get all communities that haven't been geocoded
    const allCommunities = await db.select().from(communities);
    const toGeocode = allCommunities.filter(c => !c.latitude || !c.longitude);
    
    console.log(`Found ${toGeocode.length} communities to geocode out of ${allCommunities.length} total`);
    
    let geocoded = 0;
    let failed = 0;
    
    for (const community of toGeocode) {
      // Construct full address from components
      const fullAddress = `${community.streetAddress}, ${community.city}, ${community.state} ${community.zipCode}`;
      
      console.log(`Geocoding: ${community.propertyName} - ${fullAddress}`);
      
      const coordinates = await geocodeAddress(fullAddress, apiKey);
      
      if (coordinates) {
        // Update community with coordinates
        await db
          .update(communities)
          .set({
            latitude: coordinates.latitude.toString(),
            longitude: coordinates.longitude.toString(),
            geocodedAt: new Date()
          })
          .where(eq(communities.id, community.id));
        
        geocoded++;
        console.log(`✓ ${community.propertyName}: ${coordinates.latitude}, ${coordinates.longitude}`);
      } else {
        failed++;
        console.log(`✗ Failed to geocode ${community.propertyName}`);
      }
      
      // Rate limiting - Google allows 50 requests per second
      await new Promise(resolve => setTimeout(resolve, 25));
    }
    
    console.log(`\nGeocoding complete:`);
    console.log(`✓ Successfully geocoded: ${geocoded}`);
    console.log(`✗ Failed: ${failed}`);
    
    res.json({
      success: true,
      geocoded,
      failed,
      total: allCommunities.length
    });
    
  } catch (error) {
    console.error('Error during geocoding:', error);
    res.status(500).json({ error: 'Geocoding failed' });
  }
});

export default router;