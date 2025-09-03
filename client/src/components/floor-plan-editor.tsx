import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { z } from 'zod';

import { useToast } from '@/hooks/use-toast';
import { insertFloorPlanSchema, type FloorPlan } from '@shared/schema';

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Home, Bed, Bath, Ruler, DollarSign } from 'lucide-react';

const floorPlanFormSchema = insertFloorPlanSchema.extend({
  bathrooms: z.number().min(0.5).max(10),
  bedrooms: z.number().min(0).max(10),
  squareFootage: z.number().optional(),
});

type FloorPlanFormData = z.infer<typeof floorPlanFormSchema>;

interface FloorPlanEditorProps {
  floorPlan?: FloorPlan | null;
  communityId: number;
  isOpen: boolean;
  onClose: () => void;
  onSave?: (floorPlan: FloorPlan) => void;
}

export function FloorPlanEditor({
  floorPlan,
  communityId,
  isOpen,
  onClose,
  onSave,
}: FloorPlanEditorProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const form = useForm<FloorPlanFormData>({
    resolver: zodResolver(floorPlanFormSchema),
    defaultValues: {
      communityId,
      name: '',
      bedrooms: 1,
      bathrooms: 1,
      squareFootage: undefined,
      careLevel: 'Independent Living',
      basePrice: '',
      entryFee: '',
      availability: 'Available',
      description: '',
    },
  });

  const createMutation = useMutation({
    mutationFn: async (data: FloorPlanFormData) => {
      console.log('Creating floor plan with data:', data);
      console.log('URL:', `/api/communities/${communityId}/floorplans`);
      try {
        const response = await fetch(`/api/communities/${communityId}/floorplans`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(data),
          credentials: 'include'
        });
        
        if (!response.ok) {
          const text = (await response.text()) || response.statusText;
          throw new Error(`${response.status}: ${text}`);
        }
        
        console.log('Response received:', response.status);
        return response.json();
      } catch (error) {
        console.error('API request failed:', error);
        throw error;
      }
    },
    onSuccess: (newFloorPlan) => {
      queryClient.invalidateQueries({ queryKey: ['/api/communities', communityId, 'floorplans'] });
      toast({
        title: "Success",
        description: "Floor plan created successfully.",
      });
      onSave?.(newFloorPlan);
      onClose();
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to create floor plan. Please try again.",
        variant: "destructive",
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async (data: FloorPlanFormData) => {
      const response = await fetch(`/api/floorplans/${floorPlan?.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data),
        credentials: 'include'
      });
      
      if (!response.ok) {
        const text = (await response.text()) || response.statusText;
        throw new Error(`${response.status}: ${text}`);
      }
      
      return response.json();
    },
    onSuccess: (updatedFloorPlan) => {
      queryClient.invalidateQueries({ queryKey: ['/api/communities', communityId, 'floorplans'] });
      toast({
        title: "Success",
        description: "Floor plan updated successfully.",
      });
      onSave?.(updatedFloorPlan);
      onClose();
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update floor plan. Please try again.",
        variant: "destructive",
      });
    },
  });

  useEffect(() => {
    if (floorPlan) {
      form.reset({
        communityId,
        name: floorPlan.name || '',
        bedrooms: floorPlan.bedrooms || 1,
        bathrooms: floorPlan.bathrooms || 1,
        squareFootage: floorPlan.squareFootage || undefined,
        careLevel: floorPlan.careLevel || 'Independent Living',
        basePrice: floorPlan.basePrice || '',
        entryFee: floorPlan.entryFee || '',
        availability: floorPlan.availability || 'Available',
        description: floorPlan.description || '',
      });
    } else {
      form.reset({
        communityId,
        name: '',
        bedrooms: 1,
        bathrooms: 1,
        squareFootage: undefined,
        careLevel: 'Independent Living',
        basePrice: '',
        entryFee: '',
        availability: 'Available',
        description: '',
      });
    }
  }, [floorPlan, communityId, form]);

  const onSubmit = (data: FloorPlanFormData) => {
    console.log('Form submitted with data:', data);
    console.log('Form validation errors:', form.formState.errors);
    console.log('Is form valid:', form.formState.isValid);
    
    if (floorPlan) {
      console.log('Updating existing floor plan:', floorPlan.id);
      updateMutation.mutate(data);
    } else {
      console.log('Creating new floor plan for community:', communityId);
      createMutation.mutate(data);
    }
  };

  const careLevelOptions = [
    "Independent Living",
    "Assisted Living",
    "Memory Care",
    "Skilled Nursing",
    "Enhanced Living",
  ];

  const availabilityOptions = [
    "Available",
    "Waitlist",
    "Unavailable",
  ];

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Home className="w-5 h-5" />
            {floorPlan ? 'Edit Floor Plan' : 'Add New Floor Plan'}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={(e) => {
          e.preventDefault();
          console.log('Form submit event triggered');
          form.handleSubmit(onSubmit)(e);
        }} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="name">Floor Plan Name *</Label>
              <Input
                id="name"
                {...form.register('name')}
                placeholder="e.g., Windsor Floor Plan"
              />
              {form.formState.errors.name && (
                <p className="text-sm text-red-500">{form.formState.errors.name.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="bedrooms" className="flex items-center gap-2">
                <Bed className="w-4 h-4" />
                Bedrooms *
              </Label>
              <Input
                id="bedrooms"
                type="number"
                min="0"
                max="10"
                {...form.register('bedrooms', { valueAsNumber: true })}
                placeholder="2"
              />
              {form.formState.errors.bedrooms && (
                <p className="text-sm text-red-500">{form.formState.errors.bedrooms.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="bathrooms" className="flex items-center gap-2">
                <Bath className="w-4 h-4" />
                Bathrooms *
              </Label>
              <Input
                id="bathrooms"
                type="number"
                min="0.5"
                max="10"
                step="0.5"
                {...form.register('bathrooms', { valueAsNumber: true })}
                placeholder="2"
              />
              {form.formState.errors.bathrooms && (
                <p className="text-sm text-red-500">{form.formState.errors.bathrooms.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="squareFootage" className="flex items-center gap-2">
                <Ruler className="w-4 h-4" />
                Square Footage
              </Label>
              <Input
                id="squareFootage"
                type="number"
                min="0"
                {...form.register('squareFootage', { valueAsNumber: true })}
                placeholder="1200"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="careLevel">Care Level *</Label>
              <Select 
                value={form.watch('careLevel')} 
                onValueChange={(value) => form.setValue('careLevel', value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select care level" />
                </SelectTrigger>
                <SelectContent>
                  {careLevelOptions.map((level) => (
                    <SelectItem key={level} value={level}>{level}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="basePrice" className="flex items-center gap-2">
                <DollarSign className="w-4 h-4" />
                Base Price
              </Label>
              <Input
                id="basePrice"
                {...form.register('basePrice')}
                placeholder="e.g., $3,500/month"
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
              <Label htmlFor="availability">Availability</Label>
              <Select 
                value={form.watch('availability')} 
                onValueChange={(value) => form.setValue('availability', value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select availability" />
                </SelectTrigger>
                <SelectContent>
                  {availabilityOptions.map((option) => (
                    <SelectItem key={option} value={option}>{option}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                {...form.register('description')}
                placeholder="Additional details about this floor plan..."
                rows={3}
              />
            </div>
          </div>

          <div className="flex justify-end space-x-2">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button
              type="button"
              variant="secondary"
              onClick={async () => {
                console.log('Direct API test starting...');
                try {
                  const testData = {
                    communityId,
                    name: 'Test Floor Plan',
                    bedrooms: 2,
                    bathrooms: 2,
                    squareFootage: 1200,
                    careLevel: 'Independent Living',
                    basePrice: '$3,500/month',
                    entryFee: '$2,500',
                    availability: 'Available',
                    description: 'Test floor plan'
                  };
                  
                  const response = await fetch(`/api/communities/${communityId}/floorplans`, {
                    method: 'POST',
                    headers: {
                      'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(testData),
                    credentials: 'include'
                  });
                  
                  console.log('Response status:', response.status);
                  const result = await response.json();
                  console.log('Response data:', result);
                  
                  toast({
                    title: "Test Success",
                    description: "Direct API call worked!",
                  });
                } catch (error) {
                  console.error('Direct API test failed:', error);
                  toast({
                    title: "Test Failed",
                    description: String(error),
                    variant: "destructive",
                  });
                }
              }}
            >
              Test Direct API
            </Button>
            <Button
              type="submit"
              disabled={createMutation.isPending || updateMutation.isPending}
              onClick={() => {
                console.log('Submit button clicked');
                console.log('Form valid:', form.formState.isValid);
                console.log('Form errors:', form.formState.errors);
                console.log('Form values:', form.getValues());
              }}
            >
              {createMutation.isPending || updateMutation.isPending
                ? 'Saving...'
                : floorPlan
                ? 'Update Floor Plan'
                : 'Create Floor Plan'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}