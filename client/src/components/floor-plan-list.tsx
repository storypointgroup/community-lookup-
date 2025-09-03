import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useToast } from '@/hooks/use-toast';
import { type FloorPlan } from '@shared/schema';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { FloorPlanEditor } from '@/components/floor-plan-editor';
import { 
  Home, 
  Bed, 
  Bath, 
  Ruler, 
  DollarSign, 
  Plus, 
  Edit2, 
  Trash2, 
  Users,
  AlertCircle,
  Clock,
  CheckCircle
} from 'lucide-react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';

interface FloorPlanListProps {
  communityId: number;
}

export function FloorPlanList({ communityId }: FloorPlanListProps) {
  const [selectedFloorPlan, setSelectedFloorPlan] = useState<FloorPlan | null>(null);
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: floorPlans = [], isLoading } = useQuery({
    queryKey: ['/api/communities', communityId, 'floorplans'],
    queryFn: async () => {
      const response = await fetch(`/api/communities/${communityId}/floorplans`, {
        method: 'GET',
        credentials: 'include'
      });
      
      if (!response.ok) {
        const text = (await response.text()) || response.statusText;
        throw new Error(`${response.status}: ${text}`);
      }
      
      return response.json();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      const response = await fetch(`/api/floorplans/${id}`, {
        method: 'DELETE',
        credentials: 'include'
      });
      
      if (!response.ok) {
        const text = (await response.text()) || response.statusText;
        throw new Error(`${response.status}: ${text}`);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/communities', communityId, 'floorplans'] });
      toast({
        title: "Success",
        description: "Floor plan deleted successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete floor plan. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleAddFloorPlan = () => {
    setSelectedFloorPlan(null);
    setIsEditorOpen(true);
  };

  const handleEditFloorPlan = (floorPlan: FloorPlan) => {
    setSelectedFloorPlan(floorPlan);
    setIsEditorOpen(true);
  };

  const handleDeleteFloorPlan = (id: number) => {
    deleteMutation.mutate(id);
  };

  const handleCloseEditor = () => {
    setIsEditorOpen(false);
    setSelectedFloorPlan(null);
  };

  const getAvailabilityIcon = (availability: string) => {
    switch (availability) {
      case 'Available':
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'Waitlist':
        return <Clock className="w-4 h-4 text-yellow-500" />;
      case 'Unavailable':
        return <AlertCircle className="w-4 h-4 text-red-500" />;
      default:
        return <AlertCircle className="w-4 h-4 text-gray-500" />;
    }
  };

  const getAvailabilityColor = (availability: string) => {
    switch (availability) {
      case 'Available':
        return 'bg-green-100 text-green-800';
      case 'Waitlist':
        return 'bg-yellow-100 text-yellow-800';
      case 'Unavailable':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-2 text-sm text-gray-600">Loading floor plans...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold flex items-center gap-2">
          <Home className="w-5 h-5" />
          Floor Plans ({floorPlans.length})
        </h3>
        <Button type="button" onClick={handleAddFloorPlan} className="flex items-center gap-2">
          <Plus className="w-4 h-4" />
          Add Floor Plan
        </Button>
      </div>

      {floorPlans.length === 0 ? (
        <Card>
          <CardContent className="p-8 text-center">
            <Home className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-600 mb-2">No Floor Plans Yet</h3>
            <p className="text-gray-500 mb-4">
              Create floor plans to organize pricing and availability for this community.
            </p>
            <Button type="button" onClick={handleAddFloorPlan} className="flex items-center gap-2">
              <Plus className="w-4 h-4" />
              Add First Floor Plan
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {floorPlans.map((floorPlan: FloorPlan) => (
            <Card key={floorPlan.id} className="hover:shadow-md transition-shadow">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <CardTitle className="text-base font-semibold">
                    {floorPlan.name}
                  </CardTitle>
                  <div className="flex items-center gap-1">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleEditFloorPlan(floorPlan)}
                    >
                      <Edit2 className="w-4 h-4" />
                    </Button>
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button variant="ghost" size="sm">
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Delete Floor Plan</AlertDialogTitle>
                          <AlertDialogDescription>
                            Are you sure you want to delete "{floorPlan.name}"? This action cannot be undone.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction
                            onClick={() => handleDeleteFloorPlan(floorPlan.id)}
                            className="bg-red-600 hover:bg-red-700"
                          >
                            Delete
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className={getAvailabilityColor(floorPlan.availability || 'Available')}>
                    {getAvailabilityIcon(floorPlan.availability || 'Available')}
                    {floorPlan.availability || 'Available'}
                  </Badge>
                  <Badge variant="secondary">{floorPlan.careLevel}</Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex items-center gap-2">
                    <Bed className="w-4 h-4 text-gray-500" />
                    <span className="text-sm">{floorPlan.bedrooms} bed</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Bath className="w-4 h-4 text-gray-500" />
                    <span className="text-sm">{floorPlan.bathrooms} bath</span>
                  </div>
                </div>

                {floorPlan.squareFootage && (
                  <div className="flex items-center gap-2">
                    <Ruler className="w-4 h-4 text-gray-500" />
                    <span className="text-sm">{floorPlan.squareFootage.toLocaleString()} sq ft</span>
                  </div>
                )}

                {floorPlan.basePrice && (
                  <div className="flex items-center gap-2">
                    <DollarSign className="w-4 h-4 text-gray-500" />
                    <span className="text-sm font-semibold">{floorPlan.basePrice}</span>
                  </div>
                )}

                {floorPlan.description && (
                  <p className="text-sm text-gray-600 line-clamp-2">
                    {floorPlan.description}
                  </p>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <FloorPlanEditor
        floorPlan={selectedFloorPlan}
        communityId={communityId}
        isOpen={isEditorOpen}
        onClose={handleCloseEditor}
      />
    </div>
  );
}