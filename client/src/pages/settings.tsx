import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Search, Plus, Edit, Trash2, Settings as SettingsIcon, Building, Users, Upload, Download } from 'lucide-react';
import { Community, Specialist } from '@shared/schema';
import { CommunityEditor } from '@/components/community-editor';
import { UploadModal } from '@/components/upload-modal';

export default function Settings() {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCommunity, setSelectedCommunity] = useState<Community | null>(null);
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [isUploadOpen, setIsUploadOpen] = useState(false);

  const { data: communities = [], isLoading: communitiesLoading } = useQuery({
    queryKey: ['/api/communities'],
    queryFn: async () => {
      const response = await fetch('/api/communities');
      return response.json();
    },
  });

  const { data: specialists = [], isLoading: specialistsLoading } = useQuery({
    queryKey: ['/api/specialists'],
    queryFn: async () => {
      const response = await fetch('/api/specialists');
      return response.json();
    },
  });

  const filteredCommunities = communities.filter((community: Community) =>
    community.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    community.city.toLowerCase().includes(searchTerm.toLowerCase()) ||
    community.state.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleEditCommunity = (community: Community) => {
    setSelectedCommunity(community);
    setIsEditorOpen(true);
  };

  const handleAddCommunity = () => {
    setSelectedCommunity(null);
    setIsEditorOpen(true);
  };

  const handleCloseEditor = () => {
    setIsEditorOpen(false);
    setSelectedCommunity(null);
  };

  const handleUploadComplete = () => {
    setIsUploadOpen(false);
    // Refresh data
    window.location.reload();
  };

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center space-x-3">
        <div className="p-2 bg-gray-100 rounded-lg">
          <SettingsIcon className="w-6 h-6 text-gray-600" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
          <p className="text-gray-600">Manage communities, specialists, and system data</p>
        </div>
      </div>

      <Tabs defaultValue="communities" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="communities" className="flex items-center gap-2">
            <Building className="w-4 h-4" />
            Communities
          </TabsTrigger>
          <TabsTrigger value="specialists" className="flex items-center gap-2">
            <Users className="w-4 h-4" />
            Specialists
          </TabsTrigger>
          <TabsTrigger value="data" className="flex items-center gap-2">
            <Upload className="w-4 h-4" />
            Data Management
          </TabsTrigger>
        </TabsList>

        <TabsContent value="communities">
          <Card>
            <CardHeader>
              <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <Building className="w-5 h-5" />
                    Community Management
                  </CardTitle>
                  <CardDescription>
                    Add, edit, and manage community information
                  </CardDescription>
                </div>
                <div className="flex gap-2">
                  <Button onClick={() => setIsUploadOpen(true)} variant="outline">
                    <Upload className="w-4 h-4 mr-2" />
                    Upload CSV
                  </Button>
                  <Button onClick={handleAddCommunity}>
                    <Plus className="w-4 h-4 mr-2" />
                    Add Community
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <Input
                    placeholder="Search communities..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>

                {communitiesLoading ? (
                  <div className="flex items-center justify-center py-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
                  </div>
                ) : (
                  <ScrollArea className="h-[500px]">
                    <div className="space-y-3">
                      {filteredCommunities.map((community: Community) => (
                        <div
                          key={community.id}
                          className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50"
                        >
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-1">
                              <h3 className="font-medium text-gray-900 truncate">
                                {community.name}
                              </h3>
                              {community.brand && (
                                <Badge variant="secondary" className="text-xs">
                                  {community.brand}
                                </Badge>
                              )}
                            </div>
                            <p className="text-sm text-gray-600 truncate">
                              {community.address}
                            </p>
                            <p className="text-sm text-gray-500">
                              {community.city}, {community.state} {community.zipCode}
                            </p>
                            <div className="flex flex-wrap gap-1 mt-2">
                              {community.careTypes.map((type: string, index: number) => (
                                <Badge key={index} variant="outline" className="text-xs">
                                  {type}
                                </Badge>
                              ))}
                            </div>
                          </div>
                          <div className="flex items-center gap-2 ml-4">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleEditCommunity(community)}
                            >
                              <Edit className="w-4 h-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="text-red-600 hover:text-red-700"
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </ScrollArea>
                )}

                <div className="text-sm text-gray-500 text-center">
                  {filteredCommunities.length} of {communities.length} communities
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="specialists">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="w-5 h-5" />
                Specialist Management
              </CardTitle>
              <CardDescription>
                View and manage community specialists
              </CardDescription>
            </CardHeader>
            <CardContent>
              {specialistsLoading ? (
                <div className="flex items-center justify-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
                </div>
              ) : (
                <ScrollArea className="h-[400px]">
                  <div className="space-y-3">
                    {specialists.map((specialist: Specialist) => (
                      <div
                        key={specialist.id}
                        className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50"
                      >
                        <div className="flex-1 min-w-0">
                          <h3 className="font-medium text-gray-900 truncate">
                            {specialist.name}
                          </h3>
                          <p className="text-sm text-gray-600 mt-1">
                            {specialist.assignedCommunities.length} assigned communities
                          </p>
                          <div className="flex flex-wrap gap-1 mt-2">
                            {specialist.assignedCommunities.slice(0, 3).map((community: string, index: number) => (
                              <Badge key={index} variant="outline" className="text-xs">
                                {community}
                              </Badge>
                            ))}
                            {specialist.assignedCommunities.length > 3 && (
                              <Badge variant="outline" className="text-xs">
                                +{specialist.assignedCommunities.length - 3} more
                              </Badge>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center gap-2 ml-4">
                          <Button variant="ghost" size="sm">
                            <Edit className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="data">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Upload className="w-5 h-5" />
                  Data Import
                </CardTitle>
                <CardDescription>
                  Upload CSV files to import community and specialist data
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <Button
                  onClick={() => setIsUploadOpen(true)}
                  className="w-full"
                >
                  <Upload className="w-4 h-4 mr-2" />
                  Upload Community Data
                </Button>
                <div className="text-sm text-gray-500">
                  Supported formats: CSV files with community information
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Download className="w-5 h-5" />
                  Data Export
                </CardTitle>
                <CardDescription>
                  Download current data for backup or external use
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <Button variant="outline" className="w-full">
                  <Download className="w-4 h-4 mr-2" />
                  Export Communities
                </Button>
                <Button variant="outline" className="w-full">
                  <Download className="w-4 h-4 mr-2" />
                  Export Specialists
                </Button>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="text-red-600">Data Management</CardTitle>
              <CardDescription>
                Manage system data and perform maintenance operations
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                  <h4 className="font-medium text-red-800 mb-2">Clear All Data</h4>
                  <p className="text-sm text-red-700 mb-3">
                    This will permanently delete all communities and specialists from the system.
                    This action cannot be undone.
                  </p>
                  <Button variant="destructive" size="sm">
                    <Trash2 className="w-4 h-4 mr-2" />
                    Clear All Data
                  </Button>
                </div>

                <div className="text-sm text-gray-500">
                  <p className="mb-2">System Statistics:</p>
                  <ul className="space-y-1">
                    <li>• Communities: {communities.length}</li>
                    <li>• Specialists: {specialists.length}</li>
                    <li>• Last Updated: {new Date().toLocaleString()}</li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <CommunityEditor
        community={selectedCommunity}
        isOpen={isEditorOpen}
        onClose={handleCloseEditor}
        onSave={handleCloseEditor}
      />

      <UploadModal
        isOpen={isUploadOpen}
        onClose={() => setIsUploadOpen(false)}
        onUploadComplete={handleUploadComplete}
      />
    </div>
  );
}