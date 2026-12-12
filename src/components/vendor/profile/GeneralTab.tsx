import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { TabsContent } from '@/components/ui/tabs';
import { Upload } from 'lucide-react';
import type { VendorProfileData } from '@/services/vendorProfileApi';

interface GeneralTabProps {
  avatarFile: File;
  avatarPreview: string;
  getInitials: () => string;
  handleFileChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
  handleInputChange: (field: keyof VendorProfileData | string, value: string | boolean) => void;
  profileData: VendorProfileData;
}

export default function GeneralTab({ avatarFile, avatarPreview, getInitials, handleFileChange, handleInputChange, profileData }: GeneralTabProps) {
  return (
    <TabsContent value="general" className="space-y-6 mt-6">
      <Card className="shadow-md">
        <CardHeader>
          <CardTitle>Informations générales</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-center gap-6">
            <Avatar className="h-24 w-24">
              {avatarPreview && <AvatarImage src={avatarPreview} alt="Logo boutique" />}
              <AvatarFallback className="text-2xl">
                {getInitials()}
              </AvatarFallback>
            </Avatar>
            <div>
              <input
                type="file"
                id="avatar-upload"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
              />
              <Label htmlFor="avatar-upload">
                <Button variant="outline" className="gap-2 cursor-pointer" asChild>
                  <span>
                    <Upload className="h-4 w-4" />
                    Changer le logo
                  </span>
                </Button>
              </Label>
              <p className="text-xs text-muted-foreground mt-2">PNG ou JPG, max 2MB</p>
              {avatarFile && (
                <p className="text-xs text-green-600 mt-1">
                  Nouvelle image sélectionnée
                </p>
              )}
            </div>
          </div>
    
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="shop_name">Nom de la boutique *</Label>
              <Input 
                id="shop_name" 
                value={profileData.shop_name || ''}
                onChange={(e) => handleInputChange('shop_name', e.target.value)}
                placeholder="Entrez le nom de votre boutique"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="contact_email">Email *</Label>
              <Input 
                id="contact_email" 
                type="email" 
                value={profileData.contact_email || ''}
                onChange={(e) => handleInputChange('contact_email', e.target.value)}
                placeholder="email@votreboutique.fr"
              />
            </div>
          </div>
    
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="contact_name">Nom du contact *</Label>
              <Input 
                id="contact_name" 
                value={profileData.contact_name || ''}
                onChange={(e) => handleInputChange('contact_name', e.target.value)}
                placeholder="Votre nom complet"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="contact_phone">Téléphone *</Label>
              <Input 
                id="contact_phone" 
                value={profileData.contact_phone || ''}
                onChange={(e) => handleInputChange('contact_phone', e.target.value)}
                placeholder="+223 XX XX XX XX"
              />
            </div>
          </div>
        </CardContent>
      </Card>
    
      <Card className="shadow-md">
        <CardHeader>
          <CardTitle>Service client</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="customer_service_name">Nom du service</Label>
              <Input 
                id="customer_service_name" 
                value={profileData.customer_service_name || ''}
                onChange={(e) => handleInputChange('customer_service_name', e.target.value)}
                placeholder="Service Client"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="customer_service_phone">Téléphone</Label>
              <Input 
                id="customer_service_phone" 
                value={profileData.customer_service_phone || ''}
                onChange={(e) => handleInputChange('customer_service_phone', e.target.value)}
                placeholder="+223 XX XX XX XX"
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="customer_service_email">Email du service</Label>
            <Input 
              id="customer_service_email" 
              type="email"
              value={profileData.customer_service_email || ''}
              onChange={(e) => handleInputChange('customer_service_email', e.target.value)}
              placeholder="service@votreboutique.fr"
            />
          </div>
        </CardContent>
      </Card>
    
      <Card className="shadow-md">
        <CardHeader>
          <CardTitle>Adresse professionnelle</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="address_line1">Adresse ligne 1</Label>
              <Input 
                id="address_line1" 
                value={profileData.address_line1 || ''}
                onChange={(e) => handleInputChange('address_line1', e.target.value)}
                placeholder="Rue, numéro"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="address_line2">Adresse ligne 2</Label>
              <Input 
                id="address_line2" 
                value={profileData.address_line2 || ''}
                onChange={(e) => handleInputChange('address_line2', e.target.value)}
                placeholder="Quartier"
              />
            </div>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="city">Ville</Label>
              <Input 
                id="city" 
                value={profileData.city || ''}
                onChange={(e) => handleInputChange('city', e.target.value)}
                placeholder="Bamako"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="region">Région</Label>
              <Input 
                id="region" 
                value={profileData.region || ''}
                onChange={(e) => handleInputChange('region', e.target.value)}
                placeholder="Région"
              />
            </div>
          </div>
        </CardContent>
      </Card>
    </TabsContent>
  );
}
