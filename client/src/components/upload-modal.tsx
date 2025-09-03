import { useState } from "react";
import { X, Upload, CloudUpload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface UploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onUploadComplete: () => void;
}

export function UploadModal({ isOpen, onClose, onUploadComplete }: UploadModalProps) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploadType, setUploadType] = useState<"communities" | "specialists">("communities");
  const [updateStrategy, setUpdateStrategy] = useState<"incremental" | "full">("incremental");
  const [isUploading, setIsUploading] = useState(false);
  const [showFieldMapping, setShowFieldMapping] = useState(false);
  const [csvHeaders, setCsvHeaders] = useState<string[]>([]);
  const [fieldMappings, setFieldMappings] = useState<Record<string, string>>({});
  const { toast } = useToast();

  const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file && file.type === "text/csv") {
      setSelectedFile(file);
      
      // Preview CSV headers for field mapping
      const text = await file.text();
      const lines = text.split('\n');
      if (lines.length > 0) {
        const headers = lines[0].split(',').map(h => h.trim().replace(/"/g, ''));
        setCsvHeaders(headers);
        setShowFieldMapping(true);
        
        // Auto-map obvious fields
        const autoMappings: Record<string, string> = {};
        headers.forEach(header => {
          const lower = header.toLowerCase();
          if (lower.includes('property') && lower.includes('name')) {
            autoMappings['name'] = header;
          } else if (lower.includes('community') && lower.includes('name')) {
            autoMappings['name'] = header;
          } else if (lower.includes('address')) {
            autoMappings['address'] = header;
          } else if (lower.includes('phone')) {
            autoMappings['phoneNumber'] = header;
          } else if (lower.includes('specialist')) {
            autoMappings['specialistName'] = header;
          }
        });
        setFieldMappings(autoMappings);
      }
    } else {
      toast({
        title: "Invalid file type",
        description: "Please select a CSV file",
        variant: "destructive",
      });
    }
  };

  const handleUpload = async () => {
    if (!selectedFile) {
      toast({
        title: "No file selected",
        description: "Please select a CSV file to upload",
        variant: "destructive",
      });
      return;
    }

    setIsUploading(true);
    
    try {
      const formData = new FormData();
      formData.append("csv", selectedFile);
      formData.append("strategy", updateStrategy);
      formData.append("fieldMappings", JSON.stringify(fieldMappings));
      
      const endpoint = uploadType === "communities" ? "/api/upload/communities" : "/api/upload/specialists";
      
      const response = await apiRequest("POST", endpoint, formData);
      const result = await response.json();
      
      toast({
        title: "Upload successful",
        description: result.summary || `${result.count} ${uploadType} processed successfully`,
      });
      
      // Invalidate cache to force refetch
      queryClient.invalidateQueries({ queryKey: ["/api/communities"] });
      queryClient.invalidateQueries({ queryKey: ["/api/specialists"] });
      
      onUploadComplete();
      handleClose();
    } catch (error) {
      console.error("Upload error:", error);
      toast({
        title: "Upload failed",
        description: "There was an error uploading the file. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsUploading(false);
    }
  };

  const handleClose = () => {
    setSelectedFile(null);
    setUploadType("communities");
    setUpdateStrategy("incremental");
    setShowFieldMapping(false);
    setCsvHeaders([]);
    setFieldMappings({});
    onClose();
  };

  const requiredFields = uploadType === "communities" 
    ? ['name', 'address', 'specialistName']
    : ['name', 'assignedCommunities'];

  const isReadyToUpload = requiredFields.every(field => fieldMappings[field]);

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      handleClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div 
      className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4"
      onClick={handleBackdropClick}
    >
      <div className="bg-white rounded-lg max-w-md w-full">
        <div className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-gray-900">Upload Data</h2>
            <button
              onClick={handleClose}
              className="text-gray-500 hover:text-gray-700 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          
          <div className="mb-4">
            <Label htmlFor="upload-type" className="text-sm font-medium text-gray-700 mb-2">
              Data Type
            </Label>
            <Select value={uploadType} onValueChange={(value: "communities" | "specialists") => setUploadType(value)}>
              <SelectTrigger>
                <SelectValue placeholder="Select data type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="communities">Communities</SelectItem>
                <SelectItem value="specialists">Specialists</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="mb-4">
            <Label htmlFor="update-strategy" className="text-sm font-medium text-gray-700 mb-2">
              Update Strategy
            </Label>
            <Select value={updateStrategy} onValueChange={(value: "incremental" | "full") => setUpdateStrategy(value)}>
              <SelectTrigger>
                <SelectValue placeholder="Select update strategy" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="incremental">Incremental Update (Recommended)</SelectItem>
                <SelectItem value="full">Full Replacement</SelectItem>
              </SelectContent>
            </Select>
            <div className="text-xs text-gray-500 mt-1">
              {updateStrategy === "incremental" 
                ? "Only updates changed data, preserves existing records"
                : "Replaces all existing data with CSV content"
              }
            </div>
          </div>

          <div className="mb-4">
            <Label htmlFor="csv-upload" className="text-sm font-medium text-gray-700 mb-2">
              Select CSV File
            </Label>
            <div 
              className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-gray-400 transition-colors cursor-pointer"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                const input = document.getElementById('csv-upload') as HTMLInputElement;
                if (input) {
                  input.click();
                }
              }}
              onDragOver={(e) => {
                e.preventDefault();
                e.stopPropagation();
              }}
              onDragEnter={(e) => {
                e.preventDefault();
                e.stopPropagation();
              }}
              onDrop={(e) => {
                e.preventDefault();
                e.stopPropagation();
                const files = e.dataTransfer.files;
                if (files.length > 0) {
                  setSelectedFile(files[0]);
                }
              }}
            >
              <CloudUpload className="w-12 h-12 text-gray-400 mx-auto mb-2" />
              <p className="text-sm text-gray-600 mb-2">
                Drag and drop your CSV file here, or click to browse
              </p>
              <input
                id="csv-upload"
                type="file"
                accept=".csv,.xlsx,.xls"
                onChange={handleFileSelect}
                style={{ display: 'none' }}
                onClick={(e) => e.stopPropagation()}
              />
              <Button 
                type="button"
                variant="outline" 
                className="text-primary hover:text-primary/80"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  const input = document.getElementById('csv-upload') as HTMLInputElement;
                  if (input) {
                    input.click();
                  }
                }}
              >
                Choose File
              </Button>
              {selectedFile && (
                <div className="mt-3 flex items-center justify-center">
                  <p className="text-sm text-gray-600">
                    Selected: {selectedFile.name}
                  </p>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      setSelectedFile(null);
                    }}
                    className="ml-2 text-red-500 hover:text-red-700 text-lg font-bold"
                  >
                    ×
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className="flex space-x-3">
            <Button
              onClick={handleUpload}
              disabled={!selectedFile || isUploading}
              className="flex-1 bg-primary hover:bg-primary/90 text-white"
            >
              {isUploading ? "Uploading..." : "Upload"}
            </Button>
            <Button
              onClick={handleClose}
              variant="outline"
              className="flex-1"
            >
              Cancel
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
