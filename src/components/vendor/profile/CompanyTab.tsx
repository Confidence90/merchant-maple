import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { TabsContent } from '@/components/ui/tabs';
import type { VendorProfileData } from '@/services/vendorProfileApi';

interface CompanyTabProps {
  handleInputChange: (field: keyof VendorProfileData | string, value: string | boolean) => void;
  profileData: VendorProfileData;
}

export default function CompanyTab({ handleInputChange, profileData }: CompanyTabProps) {
  return (
    <TabsContent value="societe" className="space-y-6 mt-6">
      <Card className="shadow-md">
        <CardHeader>
          <CardTitle>Informations de la société</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="account_type">Type de compte</Label>
            <Select 
              value={profileData.account_type || 'individual'} 
              onValueChange={(value: 'individual' | 'company') => handleInputChange('account_type', value)}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="individual">Individuel</SelectItem>
                <SelectItem value="company">Entreprise</SelectItem>
              </SelectContent>
            </Select>
          </div>
    
          {profileData.account_type === "company" && (
            <>
              <div className="space-y-2">
                <Label htmlFor="company_name">Nom de l'entreprise</Label>
                <Input 
                  id="company_name" 
                  value={profileData.company_name || ''}
                  onChange={(e) => handleInputChange('company_name', e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="legal_representative">Représentant légal</Label>
                <Input 
                  id="legal_representative" 
                  value={profileData.legal_representative || ''}
                  onChange={(e) => handleInputChange('legal_representative', e.target.value)}
                />
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="tax_id">Numéro fiscal (TIN)</Label>
                  <Input 
                    id="tax_id" 
                    value={profileData.tax_id || ''}
                    onChange={(e) => handleInputChange('tax_id', e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="vat_number">Numéro de TVA</Label>
                  <Input 
                    id="vat_number" 
                    value={profileData.vat_number || ''}
                    onChange={(e) => handleInputChange('vat_number', e.target.value)}
                  />
                </div>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </TabsContent>
  );
}
