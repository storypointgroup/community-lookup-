import { User, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Specialist } from "@shared/schema";

interface SpecialistCardProps {
  specialist: Specialist;
  onContact: (specialist: Specialist) => void;
  onViewCommunities: (specialist: Specialist) => void;
}

export function SpecialistCard({ specialist, onContact, onViewCommunities }: SpecialistCardProps) {
  const displayCommunities = specialist.assignedCommunities.slice(0, 4);
  const hasMoreCommunities = specialist.assignedCommunities.length > 4;

  return (
    <div className="bg-gray-50 rounded-lg p-4 hover:bg-gray-100 transition-colors">
      <div className="flex items-center space-x-3 mb-3">
        <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center">
          {specialist.assignedCommunities.length > 1 ? (
            <Users className="w-5 h-5 text-white" />
          ) : (
            <User className="w-5 h-5 text-white" />
          )}
        </div>
        <div>
          <h3 className="font-medium text-gray-900">{specialist.name}</h3>
          <p className="text-sm text-gray-600">
            {specialist.assignedCommunities.length > 1 ? "Community Specialists" : "Community Specialist"}
          </p>
        </div>
      </div>
      
      <div className="mb-3">
        <h4 className="text-sm font-medium text-gray-700 mb-1">Assigned Communities:</h4>
        <div className="space-y-1">
          {displayCommunities.map((community, index) => (
            <button
              key={index}
              onClick={() => onViewCommunities(specialist)}
              className="text-xs text-primary hover:text-primary/80 block transition-colors"
            >
              {community}
            </button>
          ))}
          {hasMoreCommunities && (
            <button
              onClick={() => onViewCommunities(specialist)}
              className="text-xs text-gray-500 hover:text-gray-700 block transition-colors"
            >
              +{specialist.assignedCommunities.length - 4} more...
            </button>
          )}
        </div>
      </div>
      
      <div className="flex space-x-2">
        <Button
          onClick={() => onContact(specialist)}
          className="flex-1 bg-primary hover:bg-primary/90 text-white text-sm"
        >
          Contact
        </Button>
        <Button
          onClick={() => onViewCommunities(specialist)}
          variant="outline"
          className="text-sm"
        >
          View
        </Button>
      </div>
    </div>
  );
}
