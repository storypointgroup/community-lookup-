import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Building, MapPin, DollarSign, Users, Car, Home, Phone } from 'lucide-react';
import { Community, insertCommunitySchema } from '@shared/schema';
import { apiRequest } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';
import { FloorPlanList } from '@/components/floor-plan-list';

interface CommunityEditorProps {
  community?: Community | null;
  isOpen: boolean;
  onClose: () => void;
  onSave?: (community: Community) => void;
}

// Create a form schema based on the insert schema
const communityFormSchema = insertCommunitySchema.extend({
  careTypes: z.array(z.string()).default([]),
  amenities: z.array(z.string()).default([]),
  services: z.array(z.string()).default([]),
  accessibility: z.array(z.string()).default([]),
  pricing: z.record(z.string()).default({}),
  squareFootage: z.record(z.string()).default({}),
});

type CommunityFormData = z.infer<typeof communityFormSchema>;

export function CommunityEditor({ community, isOpen, onClose, onSave }: CommunityEditorProps) {
  const [activeTab, setActiveTab] = useState("basic");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const form = useForm<CommunityFormData>({
    resolver: zodResolver(communityFormSchema),
    defaultValues: {
      name: '',
      address: '',
      city: '',
      state: '',
      zipCode: '',
      brand: '',
      county: '',
      timezone: '',
      phoneNumber: '',
      faxNumber: '',
      website: '',
      email: '',
      communityType: '',
      careTypes: [],
      totalUnits: 0,
      totalBeds: 0,
      totalResidents: 0,
      yearBuilt: null,
      yearRenovated: null,
      occupancyRate: null,
      waitlistCount: null,
      amenities: [],
      services: [],
      accessibility: [],
      petPolicy: '',
      visitingHours: '',
      contactPerson: '',
      contactTitle: '',
      contactPhone: '',
      contactEmail: '',
      pricing: {},
      squareFootage: {},
      communityFee: '',
      petFee: '',
      garageRate: '',
      carportRate: '',
      guestSuite: '',
      respiteCare: '',
      adultDayProgram: '',
      alzheimersCare: '',
      assistedLivingRate: '',
      independentLivingRate: '',
      memoryCareRate: '',
      skilledNursingRate: '',
      hoaFees: '',
      entryFee: '',
      monthlyServiceFee: '',
      mealPlan: '',
      utilities: '',
      cableTv: '',
      internet: '',
      housekeeping: '',
      laundry: '',
      maintenance: '',
      transportation: '',
      security: '',
      emergencyResponse: '',
      medicationManagement: '',
      personalCare: '',
      nursingCare: '',
      physicalTherapy: '',
      occupationalTherapy: '',
      speechTherapy: '',
      socialActivities: '',
      fitnessPrograms: '',
      diningOptions: '',
      libraryAccess: '',
      computerAccess: '',
      wifiAvailable: '',
      parkingAvailable: '',
      wheelchairAccessible: '',
      elevatorAccess: '',
      handicapParking: '',
      visualAids: '',
      hearingAids: '',
      specialistName: '',
      specialistEmail: '',
      specialistPhone: '',
      specialistAddress: '',
      leasingTerms: '',
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: CommunityFormData) => {
      return await apiRequest('POST', '/api/communities', data);
    },
    onSuccess: (data) => {
      toast({
        title: "Community Created",
        description: "The community has been successfully created.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/communities'] });
      onSave?.(data);
      onClose();
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to create community. Please try again.",
        variant: "destructive",
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async (data: CommunityFormData) => {
      return await apiRequest('PUT', `/api/communities/${community?.id}`, data);
    },
    onSuccess: (data) => {
      toast({
        title: "Community Updated",
        description: "The community has been successfully updated.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/communities'] });
      onSave?.(data);
      onClose();
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to update community. Please try again.",
        variant: "destructive",
      });
    },
  });

  useEffect(() => {
    if (community) {
      form.reset({
        name: community.name || '',
        address: community.address || '',
        city: community.city || '',
        state: community.state || '',
        zipCode: community.zipCode || '',
        brand: community.brand || '',
        county: community.county || '',
        timezone: community.timezone || '',
        phoneNumber: community.phoneNumber || '',
        faxNumber: community.faxNumber || '',
        website: community.website || '',
        email: community.email || '',
        communityType: community.communityType || '',
        careTypes: community.careTypes || [],
        totalUnits: community.totalUnits || 0,
        totalBeds: community.totalBeds || 0,
        totalResidents: community.totalResidents || 0,
        yearBuilt: community.yearBuilt,
        yearRenovated: community.yearRenovated,
        occupancyRate: community.occupancyRate,
        waitlistCount: community.waitlistCount,
        amenities: community.amenities || [],
        services: community.services || [],
        accessibility: community.accessibility || [],
        petPolicy: community.petPolicy || '',
        visitingHours: community.visitingHours || '',
        contactPerson: community.contactPerson || '',
        contactTitle: community.contactTitle || '',
        contactPhone: community.contactPhone || '',
        contactEmail: community.contactEmail || '',
        pricing: community.pricing || {},
        squareFootage: community.squareFootage || {},
        communityFee: community.communityFee || '',
        petFee: community.petFee || '',
        garageRate: community.garageRate || '',
        carportRate: community.carportRate || '',
        guestSuite: community.guestSuite || '',
        respiteCare: community.respiteCare || '',
        adultDayProgram: community.adultDayProgram || '',
        alzheimersCare: community.alzheimersCare || '',
        assistedLivingRate: community.assistedLivingRate || '',
        independentLivingRate: community.independentLivingRate || '',
        memoryCareRate: community.memoryCareRate || '',
        skilledNursingRate: community.skilledNursingRate || '',
        hoaFees: community.hoaFees || '',
        entryFee: community.entryFee || '',
        monthlyServiceFee: community.monthlyServiceFee || '',
        mealPlan: community.mealPlan || '',
        utilities: community.utilities || '',
        cableTv: community.cableTv || '',
        internet: community.internet || '',
        housekeeping: community.housekeeping || '',
        laundry: community.laundry || '',
        maintenance: community.maintenance || '',
        transportation: community.transportation || '',
        security: community.security || '',
        emergencyResponse: community.emergencyResponse || '',
        medicationManagement: community.medicationManagement || '',
        personalCare: community.personalCare || '',
        nursingCare: community.nursingCare || '',
        physicalTherapy: community.physicalTherapy || '',
        occupationalTherapy: community.occupationalTherapy || '',
        speechTherapy: community.speechTherapy || '',
        socialActivities: community.socialActivities || '',
        fitnessPrograms: community.fitnessPrograms || '',
        diningOptions: community.diningOptions || '',
        libraryAccess: community.libraryAccess || '',
        computerAccess: community.computerAccess || '',
        wifiAvailable: community.wifiAvailable || '',
        parkingAvailable: community.parkingAvailable || '',
        wheelchairAccessible: community.wheelchairAccessible || '',
        elevatorAccess: community.elevatorAccess || '',
        handicapParking: community.handicapParking || '',
        visualAids: community.visualAids || '',
        hearingAids: community.hearingAids || '',
        specialistName: community.specialistName || '',
        specialistEmail: community.specialistEmail || '',
        specialistPhone: community.specialistPhone || '',
        specialistAddress: community.specialistAddress || '',
        leasingTerms: community.leasingTerms || '',
      });
    } else {
      form.reset();
    }
  }, [community, form]);

  const onSubmit = (data: CommunityFormData) => {
    if (community) {
      updateMutation.mutate(data);
    } else {
      createMutation.mutate(data);
    }
  };

  const careTypeOptions = [
    "Independent Living",
    "Assisted Living",
    "Memory Care",
    "Skilled Nursing",
    "Continuing Care Retirement Community (CCRC)",
    "Adult Day Care",
    "Respite Care",
    "Alzheimer's Care",
    "Dementia Care",
    "Rehabilitation Services"
  ];

  const amenityOptions = [
    "Swimming Pool",
    "Fitness Center",
    "Library",
    "Beauty Salon",
    "Barber Shop",
    "Chapel",
    "Theater",
    "Game Room",
    "Arts & Crafts Room",
    "Computer Lab",
    "Business Center",
    "Gift Shop",
    "Café",
    "Restaurant",
    "Private Dining",
    "Outdoor Patio",
    "Garden",
    "Walking Paths",
    "Parking Garage",
    "Guest Suites",
    "Pet Park",
    "Spa",
    "Wellness Center",
    "Physical Therapy",
    "Occupational Therapy"
  ];

  const serviceOptions = [
    "24/7 Nursing Care",
    "Medication Management",
    "Personal Care Assistance",
    "Housekeeping",
    "Laundry Service",
    "Transportation",
    "Meal Service",
    "Emergency Response",
    "Security",
    "Maintenance",
    "Activities Programming",
    "Social Services",
    "Rehabilitation Services",
    "Memory Care Programs",
    "Wellness Programs",
    "Spiritual Care",
    "Pet Care",
    "Concierge Services",
    "Banking Services",
    "Beauty Services"
  ];

  const accessibilityOptions = [
    "Wheelchair Accessible",
    "Elevator Access",
    "Handicap Parking",
    "Accessible Bathrooms",
    "Accessible Doorways",
    "Ramps",
    "Accessible Kitchen",
    "Emergency Pull Cords",
    "Visual Aids",
    "Hearing Aids",
    "Accessible Transportation",
    "Accessible Dining",
    "Accessible Common Areas",
    "Accessible Outdoor Areas"
  ];

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-hidden">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Building className="w-5 h-5" />
            {community ? 'Edit Community' : 'Add New Community'}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="grid w-full grid-cols-6">
              <TabsTrigger value="basic">Basic Info</TabsTrigger>
              <TabsTrigger value="property">Property</TabsTrigger>
              <TabsTrigger value="floorplans">Floor Plans</TabsTrigger>
              <TabsTrigger value="pricing">Pricing</TabsTrigger>
              <TabsTrigger value="amenities">Amenities</TabsTrigger>
              <TabsTrigger value="services">Services</TabsTrigger>
            </TabsList>

            <ScrollArea className="h-[500px] w-full">
              <TabsContent value="basic" className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Building className="w-4 h-4" />
                      Basic Information
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="name">Community Name *</Label>
                      <Input
                        id="name"
                        {...form.register('name')}
                        placeholder="Enter community name"
                      />
                      {form.formState.errors.name && (
                        <p className="text-sm text-red-500">{form.formState.errors.name.message}</p>
                      )}
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="brand">Brand</Label>
                      <Input
                        id="brand"
                        {...form.register('brand')}
                        placeholder="Enter brand name"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="address">Address *</Label>
                      <Input
                        id="address"
                        {...form.register('address')}
                        placeholder="Enter full address"
                      />
                      {form.formState.errors.address && (
                        <p className="text-sm text-red-500">{form.formState.errors.address.message}</p>
                      )}
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="city">City *</Label>
                      <Input
                        id="city"
                        {...form.register('city')}
                        placeholder="Enter city"
                      />
                      {form.formState.errors.city && (
                        <p className="text-sm text-red-500">{form.formState.errors.city.message}</p>
                      )}
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="state">State *</Label>
                      <Input
                        id="state"
                        {...form.register('state')}
                        placeholder="Enter state"
                      />
                      {form.formState.errors.state && (
                        <p className="text-sm text-red-500">{form.formState.errors.state.message}</p>
                      )}
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="zipCode">ZIP Code</Label>
                      <Input
                        id="zipCode"
                        {...form.register('zipCode')}
                        placeholder="Enter ZIP code"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="county">County</Label>
                      <Input
                        id="county"
                        {...form.register('county')}
                        placeholder="Enter county"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="timezone">Timezone</Label>
                      <Select onValueChange={(value) => form.setValue('timezone', value)}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select timezone" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Eastern">Eastern</SelectItem>
                          <SelectItem value="Central">Central</SelectItem>
                          <SelectItem value="Mountain">Mountain</SelectItem>
                          <SelectItem value="Pacific">Pacific</SelectItem>
                          <SelectItem value="Alaska">Alaska</SelectItem>
                          <SelectItem value="Hawaii">Hawaii</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="phoneNumber">Phone Number</Label>
                      <Input
                        id="phoneNumber"
                        {...form.register('phoneNumber')}
                        placeholder="Enter phone number"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="faxNumber">Fax Number</Label>
                      <Input
                        id="faxNumber"
                        {...form.register('faxNumber')}
                        placeholder="Enter fax number"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="website">Website</Label>
                      <Input
                        id="website"
                        {...form.register('website')}
                        placeholder="Enter website URL"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="email">Email</Label>
                      <Input
                        id="email"
                        type="email"
                        {...form.register('email')}
                        placeholder="Enter email address"
                      />
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Users className="w-4 h-4" />
                      Care Types
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-2 gap-2">
                      {careTypeOptions.map((careType) => (
                        <div key={careType} className="flex items-center space-x-2">
                          <Checkbox
                            id={careType}
                            checked={form.watch('careTypes')?.includes(careType)}
                            onCheckedChange={(checked) => {
                              const current = form.getValues('careTypes') || [];
                              if (checked) {
                                form.setValue('careTypes', [...current, careType]);
                              } else {
                                form.setValue('careTypes', current.filter(type => type !== careType));
                              }
                            }}
                          />
                          <Label htmlFor={careType} className="text-sm">{careType}</Label>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="property" className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Home className="w-4 h-4" />
                      Property Details
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="communityType">Community Type</Label>
                      <Input
                        id="communityType"
                        {...form.register('communityType')}
                        placeholder="Enter community type"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="totalUnits">Total Units</Label>
                      <Input
                        id="totalUnits"
                        type="number"
                        {...form.register('totalUnits', { valueAsNumber: true })}
                        placeholder="Enter total units"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="totalBeds">Total Beds</Label>
                      <Input
                        id="totalBeds"
                        type="number"
                        {...form.register('totalBeds', { valueAsNumber: true })}
                        placeholder="Enter total beds"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="totalResidents">Total Residents</Label>
                      <Input
                        id="totalResidents"
                        type="number"
                        {...form.register('totalResidents', { valueAsNumber: true })}
                        placeholder="Enter total residents"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="yearBuilt">Year Built</Label>
                      <Input
                        id="yearBuilt"
                        type="number"
                        {...form.register('yearBuilt', { valueAsNumber: true })}
                        placeholder="Enter year built"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="yearRenovated">Year Renovated</Label>
                      <Input
                        id="yearRenovated"
                        type="number"
                        {...form.register('yearRenovated', { valueAsNumber: true })}
                        placeholder="Enter year renovated"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="occupancyRate">Occupancy Rate (%)</Label>
                      <Input
                        id="occupancyRate"
                        type="number"
                        step="0.1"
                        {...form.register('occupancyRate', { valueAsNumber: true })}
                        placeholder="Enter occupancy rate"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="waitlistCount">Waitlist Count</Label>
                      <Input
                        id="waitlistCount"
                        type="number"
                        {...form.register('waitlistCount', { valueAsNumber: true })}
                        placeholder="Enter waitlist count"
                      />
                    </div>

                    <div className="space-y-2 md:col-span-2">
                      <Label htmlFor="petPolicy">Pet Policy</Label>
                      <Textarea
                        id="petPolicy"
                        {...form.register('petPolicy')}
                        placeholder="Enter pet policy details"
                        rows={3}
                      />
                    </div>

                    <div className="space-y-2 md:col-span-2">
                      <Label htmlFor="visitingHours">Visiting Hours</Label>
                      <Input
                        id="visitingHours"
                        {...form.register('visitingHours')}
                        placeholder="Enter visiting hours"
                      />
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="floorplans" className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Home className="w-4 h-4" />
                      Floor Plan Management
                    </CardTitle>
                    <CardDescription>
                      Manage floor plans for this community. Floor plans help organize pricing by room types and care levels.
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    {community?.id ? (
                      <FloorPlanList communityId={community.id} />
                    ) : (
                      <div className="text-center py-8">
                        <Home className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                        <p className="text-gray-600">Save this community first to manage floor plans</p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="pricing" className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <DollarSign className="w-4 h-4" />
                      Pricing Information
                    </CardTitle>
                    <CardDescription>Enter pricing details for different care levels and services</CardDescription>
                  </CardHeader>
                  <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="independentLivingRate">Independent Living Rate</Label>
                      <Input
                        id="independentLivingRate"
                        {...form.register('independentLivingRate')}
                        placeholder="e.g., $3,500/month"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="assistedLivingRate">Assisted Living Rate</Label>
                      <Input
                        id="assistedLivingRate"
                        {...form.register('assistedLivingRate')}
                        placeholder="e.g., $4,200/month"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="memoryCareRate">Memory Care Rate</Label>
                      <Input
                        id="memoryCareRate"
                        {...form.register('memoryCareRate')}
                        placeholder="e.g., $5,800/month"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="skilledNursingRate">Skilled Nursing Rate</Label>
                      <Input
                        id="skilledNursingRate"
                        {...form.register('skilledNursingRate')}
                        placeholder="e.g., $6,500/month"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="communityFee">Community Fee</Label>
                      <Input
                        id="communityFee"
                        {...form.register('communityFee')}
                        placeholder="e.g., $1,000"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="entryFee">Entry Fee</Label>
                      <Input
                        id="entryFee"
                        {...form.register('entryFee')}
                        placeholder="e.g., $2,500"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="monthlyServiceFee">Monthly Service Fee</Label>
                      <Input
                        id="monthlyServiceFee"
                        {...form.register('monthlyServiceFee')}
                        placeholder="e.g., $500/month"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="petFee">Pet Fee</Label>
                      <Input
                        id="petFee"
                        {...form.register('petFee')}
                        placeholder="e.g., $300/month"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="garageRate">Garage Rate</Label>
                      <Input
                        id="garageRate"
                        {...form.register('garageRate')}
                        placeholder="e.g., $75/month"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="carportRate">Carport Rate</Label>
                      <Input
                        id="carportRate"
                        {...form.register('carportRate')}
                        placeholder="e.g., $45/month"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="hoaFees">HOA Fees</Label>
                      <Input
                        id="hoaFees"
                        {...form.register('hoaFees')}
                        placeholder="e.g., $200/month"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="mealPlan">Meal Plan</Label>
                      <Input
                        id="mealPlan"
                        {...form.register('mealPlan')}
                        placeholder="e.g., $450/month"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="guestSuite">Guest Suite</Label>
                      <Input
                        id="guestSuite"
                        {...form.register('guestSuite')}
                        placeholder="e.g., $85/night"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="respiteCare">Respite Care</Label>
                      <Input
                        id="respiteCare"
                        {...form.register('respiteCare')}
                        placeholder="e.g., $200/day"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="adultDayProgram">Adult Day Program</Label>
                      <Input
                        id="adultDayProgram"
                        {...form.register('adultDayProgram')}
                        placeholder="e.g., $75/day"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="alzheimersCare">Alzheimer's Care</Label>
                      <Input
                        id="alzheimersCare"
                        {...form.register('alzheimersCare')}
                        placeholder="e.g., $6,200/month"
                      />
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Additional Services</CardTitle>
                    <CardDescription>Pricing for additional services and utilities</CardDescription>
                  </CardHeader>
                  <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="utilities">Utilities</Label>
                      <Input
                        id="utilities"
                        {...form.register('utilities')}
                        placeholder="e.g., $150/month"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="cableTv">Cable TV</Label>
                      <Input
                        id="cableTv"
                        {...form.register('cableTv')}
                        placeholder="e.g., $45/month"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="internet">Internet</Label>
                      <Input
                        id="internet"
                        {...form.register('internet')}
                        placeholder="e.g., $35/month"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="housekeeping">Housekeeping</Label>
                      <Input
                        id="housekeeping"
                        {...form.register('housekeeping')}
                        placeholder="e.g., $120/month"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="laundry">Laundry</Label>
                      <Input
                        id="laundry"
                        {...form.register('laundry')}
                        placeholder="e.g., $85/month"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="maintenance">Maintenance</Label>
                      <Input
                        id="maintenance"
                        {...form.register('maintenance')}
                        placeholder="e.g., $95/month"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="transportation">Transportation</Label>
                      <Input
                        id="transportation"
                        {...form.register('transportation')}
                        placeholder="e.g., $65/month"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="security">Security</Label>
                      <Input
                        id="security"
                        {...form.register('security')}
                        placeholder="e.g., $45/month"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="emergencyResponse">Emergency Response</Label>
                      <Input
                        id="emergencyResponse"
                        {...form.register('emergencyResponse')}
                        placeholder="e.g., $35/month"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="medicationManagement">Medication Management</Label>
                      <Input
                        id="medicationManagement"
                        {...form.register('medicationManagement')}
                        placeholder="e.g., $125/month"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="personalCare">Personal Care</Label>
                      <Input
                        id="personalCare"
                        {...form.register('personalCare')}
                        placeholder="e.g., $450/month"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="nursingCare">Nursing Care</Label>
                      <Input
                        id="nursingCare"
                        {...form.register('nursingCare')}
                        placeholder="e.g., $800/month"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="physicalTherapy">Physical Therapy</Label>
                      <Input
                        id="physicalTherapy"
                        {...form.register('physicalTherapy')}
                        placeholder="e.g., $150/session"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="occupationalTherapy">Occupational Therapy</Label>
                      <Input
                        id="occupationalTherapy"
                        {...form.register('occupationalTherapy')}
                        placeholder="e.g., $140/session"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="speechTherapy">Speech Therapy</Label>
                      <Input
                        id="speechTherapy"
                        {...form.register('speechTherapy')}
                        placeholder="e.g., $135/session"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="leasingTerms">Leasing Terms</Label>
                      <Input
                        id="leasingTerms"
                        {...form.register('leasingTerms')}
                        placeholder="e.g., 12-month minimum"
                      />
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="amenities" className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle>Amenities</CardTitle>
                    <CardDescription>Select all amenities available at this community</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-2 gap-2">
                      {amenityOptions.map((amenity) => (
                        <div key={amenity} className="flex items-center space-x-2">
                          <Checkbox
                            id={amenity}
                            checked={form.watch('amenities')?.includes(amenity)}
                            onCheckedChange={(checked) => {
                              const current = form.getValues('amenities') || [];
                              if (checked) {
                                form.setValue('amenities', [...current, amenity]);
                              } else {
                                form.setValue('amenities', current.filter(a => a !== amenity));
                              }
                            }}
                          />
                          <Label htmlFor={amenity} className="text-sm">{amenity}</Label>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Accessibility Features</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-2 gap-2">
                      {accessibilityOptions.map((feature) => (
                        <div key={feature} className="flex items-center space-x-2">
                          <Checkbox
                            id={feature}
                            checked={form.watch('accessibility')?.includes(feature)}
                            onCheckedChange={(checked) => {
                              const current = form.getValues('accessibility') || [];
                              if (checked) {
                                form.setValue('accessibility', [...current, feature]);
                              } else {
                                form.setValue('accessibility', current.filter(f => f !== feature));
                              }
                            }}
                          />
                          <Label htmlFor={feature} className="text-sm">{feature}</Label>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="services" className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle>Services</CardTitle>
                    <CardDescription>Select all services provided by this community</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-2 gap-2">
                      {serviceOptions.map((service) => (
                        <div key={service} className="flex items-center space-x-2">
                          <Checkbox
                            id={service}
                            checked={form.watch('services')?.includes(service)}
                            onCheckedChange={(checked) => {
                              const current = form.getValues('services') || [];
                              if (checked) {
                                form.setValue('services', [...current, service]);
                              } else {
                                form.setValue('services', current.filter(s => s !== service));
                              }
                            }}
                          />
                          <Label htmlFor={service} className="text-sm">{service}</Label>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Phone className="w-4 h-4" />
                      Contact Information
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="contactPerson">Contact Person</Label>
                      <Input
                        id="contactPerson"
                        {...form.register('contactPerson')}
                        placeholder="Enter contact person name"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="contactTitle">Contact Title</Label>
                      <Input
                        id="contactTitle"
                        {...form.register('contactTitle')}
                        placeholder="Enter contact title"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="contactPhone">Contact Phone</Label>
                      <Input
                        id="contactPhone"
                        {...form.register('contactPhone')}
                        placeholder="Enter contact phone"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="contactEmail">Contact Email</Label>
                      <Input
                        id="contactEmail"
                        type="email"
                        {...form.register('contactEmail')}
                        placeholder="Enter contact email"
                      />
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            </ScrollArea>
          </Tabs>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button 
              type="submit" 
              disabled={createMutation.isPending || updateMutation.isPending}
            >
              {createMutation.isPending || updateMutation.isPending ? (
                <div className="flex items-center gap-2">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  {community ? 'Updating...' : 'Creating...'}
                </div>
              ) : (
                community ? 'Update Community' : 'Create Community'
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}