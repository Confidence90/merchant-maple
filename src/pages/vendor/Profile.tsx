import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
 
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { vendorProfileApi, type VendorProfileData, type VendorStatus } from "@/services/vendorProfileApi";

import ProfileHeader from '@/components/vendor/profile/ProfileHeader';
import GeneralTab from '@/components/vendor/profile/GeneralTab';
import CompanyTab from '@/components/vendor/profile/CompanyTab';
import ShippingTab from '@/components/vendor/profile/ShippingTab';
import PoliciesTab from '@/components/vendor/profile/PoliciesTab';
import AdditionalInfoTab from '@/components/vendor/profile/AdditionalInfoTab';
// Valeurs par défaut pour éviter les champs undefined
const defaultProfileData: VendorProfileData = {
  shop_name: "",
  contact_name: "",
  contact_email: "",
  contact_phone: "",
  customer_service_name: "",
  customer_service_phone: "",
  customer_service_email: "",
  address_line1: "",
  address_line2: "",
  city: "",
  region: "",
  account_type: "individual",
  company_name: "",
  legal_representative: "",
  tax_id: "",
  vat_number: "",
  shipping_zone: "Bamako",
  shipping_address_line1: "",
  shipping_address_line2: "",
  shipping_city: "",
  shipping_state: "",
  shipping_zip: "",
  return_address_line1: "",
  return_address_line2: "",
  return_city: "",
  return_state: "",
  return_zip: "",
  has_existing_shop: "no",
  vendor_type: "retailer",
  // ⬇️ AJOUTER LES NOUVEAUX CHAMPS KYC
  status: "pending",
  verification_status: "pending",
  kyc_confidence_score: 0,
  kyc_submitted_at: "",
  business_license: "",
};

export default function Profile() {
  const { toast } = useToast();
  const [currentTab, setCurrentTab] = useState("general");
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [vendorStatus, setVendorStatus] = useState<VendorStatus | null>(null);
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string>("");
  const [userProfile, setUserProfile] = useState<any>(null);

  const [profileData, setProfileData] = useState<VendorProfileData>(defaultProfileData);

  // Charger les données au montage du composant
  useEffect(() => {
    
    loadVendorData();
  }, []);
// Dans le composant Profile, après useEffect
console.log("🔍 DEBUG - Vendor Status:", vendorStatus);
console.log("🔍 DEBUG - Profile Data:", profileData);
console.log("🔍 DEBUG - requires_kyc:", vendorStatus?.requires_kyc);
console.log("🔍 DEBUG - verification_status:", profileData?.verification_status);
  const loadVendorData = async () => {
    setLoading(true);
    try {
      // Vérifier le statut vendeur
      const status = await vendorProfileApi.checkVendorStatus();
      setVendorStatus(status);

      // Charger le profil utilisateur pour l'avatar
      try {
        const userData = await vendorProfileApi.getUserProfile();
        setUserProfile(userData);
        if (userData.avatar) {
          setAvatarPreview(userData.avatar);
        }
      } catch (error) {
        console.log("Profil utilisateur non disponible");
      }

      // Charger le profil vendeur
      const profile = await vendorProfileApi.getVendorProfile();
      
      // Fusionner avec les valeurs par défaut pour éviter les champs undefined
      setProfileData({
        ...defaultProfileData,
        ...profile
      });

    } catch (error: any) {
      console.error("Erreur chargement données:", error);
      toast({
        title: "Erreur",
        description: "Impossible de charger les données du profil",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (field: keyof VendorProfileData | string, value: string | boolean) => {
    setProfileData(prev => ({ 
      ...prev as any, 
      [field]: value === undefined ? '' : value 
    }));
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      // Vérifier la taille du fichier (max 2MB)
      if (file.size > 2 * 1024 * 1024) {
        toast({
          title: "Fichier trop volumineux",
          description: "Le fichier doit faire moins de 2MB",
          variant: "destructive",
        });
        return;
      }

      // Vérifier le type de fichier
      if (!file.type.startsWith('image/')) {
        toast({
          title: "Type de fichier invalide",
          description: "Veuillez sélectionner une image",
          variant: "destructive",
        });
        return;
      }

      setAvatarFile(file);
      setAvatarPreview(URL.createObjectURL(file));
    }
  };

  const uploadAvatar = async () => {
    if (!avatarFile) return;

    try {
      await vendorProfileApi.updateUserProfile({ avatar: avatarFile });
      toast({
        title: "Avatar mis à jour",
        description: "Votre avatar a été changé avec succès",
      });
      setAvatarFile(null); // Réinitialiser après upload réussi
    } catch (error: any) {
      console.error("Erreur upload avatar:", error);
      toast({
        title: "Erreur",
        description: error.response?.data?.error || "Impossible de mettre à jour l'avatar",
        variant: "destructive",
      });
    }
  };

  // Dans votre composant Profile - Correction de la fonction handleSave
const handleSave = async () => {
  setSaving(true);
  try {
    // Uploader l'avatar d'abord si nécessaire
    if (avatarFile) {
      await vendorProfileApi.updateUserProfile({ avatar: avatarFile });
    }

    // Nettoyer les données avant envoi
    const dataToSend = { ...profileData };
    
    // Utiliser la méthode intelligente qui gère création/mise à jour automatiquement
    const savedProfile = await vendorProfileApi.saveVendorProfile(dataToSend);
    
    toast({
      title: "Profil mis à jour",
      description: "Vos informations ont été enregistrées avec succès",
    });

    // Mettre à jour les données locales
    setProfileData({
      ...defaultProfileData,
      ...savedProfile
    });

    // Si le profil est complété et l'utilisateur n'est pas encore vendeur, proposer l'activation
    if (savedProfile.is_completed && vendorStatus && !vendorStatus.is_seller) {
      toast({
        title: "Profil complété !",
        description: "Voulez-vous activer votre statut vendeur ?",
        action: (
          <Button 
            variant="outline" 
            onClick={activateVendor}
            className="ml-2"
          >
            Activer
          </Button>
        ),
      });
    }

  } catch (error: any) {
    console.error('Erreur sauvegarde:', error);
    
    let errorMessage = "Une erreur s'est produite lors de la sauvegarde";
    
    if (error.response?.data) {
      // Gestion spécifique des erreurs du backend
      if (error.response.data.error) {
        errorMessage = error.response.data.error;
      } else if (error.response.data.message) {
        errorMessage = error.response.data.message;
      } else if (typeof error.response.data === 'object') {
        // Erreurs de validation Django
        const fieldErrors = Object.values(error.response.data).flat();
        errorMessage = fieldErrors.join(', ');
      }
    }
    
    toast({
      title: "Erreur",
      description: errorMessage,
      variant: "destructive",
    });
  } finally {
    setSaving(false);
  }
};

  const activateVendor = async () => {
    try {
      await vendorProfileApi.activateVendorStatus();
      // Recharger le statut
      const status = await vendorProfileApi.checkVendorStatus();
      setVendorStatus(status);
      toast({
        title: "Félicitations !",
        description: "Vous êtes maintenant vendeur sur E-Sugu",
      });
    } catch (error: any) {
      toast({
        title: "Erreur",
        description: error.response?.data?.error || "Impossible d'activer le statut vendeur",
        variant: "destructive",
      });
    }
  };

  // Fonction utilitaire pour obtenir les initiales
  const getInitials = () => {
    if (profileData.contact_name) {
      return profileData.contact_name.substring(0, 2).toUpperCase();
    }
    if (userProfile?.first_name) {
      return `${userProfile.first_name[0]}${userProfile.last_name?.[0] || ''}`.toUpperCase();
    }
    return 'MB';
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <span className="ml-2">Chargement du profil...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <ProfileHeader
        activateVendor={activateVendor}
        loadVendorData={loadVendorData}
        profileData={profileData}
        setVendorStatus={setVendorStatus}
        toast={toast}
        vendorStatus={vendorStatus}
      />

      <Tabs value={currentTab} onValueChange={setCurrentTab} className="w-full">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="general">Général</TabsTrigger>
          <TabsTrigger value="societe">Société</TabsTrigger>
          <TabsTrigger value="expedition">Expédition</TabsTrigger>
          <TabsTrigger value="politiques">Politiques</TabsTrigger>
          <TabsTrigger value="complementaires">Complémentaires</TabsTrigger>
        </TabsList>

        <GeneralTab
          avatarFile={avatarFile}
          avatarPreview={avatarPreview}
          getInitials={getInitials}
          handleFileChange={handleFileChange}
          handleInputChange={handleInputChange}
          profileData={profileData}
        />

        <CompanyTab
          handleInputChange={handleInputChange}
          profileData={profileData}
        />

        <ShippingTab
          handleInputChange={handleInputChange}
          profileData={profileData}
        />

        <PoliciesTab
          handleInputChange={handleInputChange}
          profileData={profileData}
        />

        <AdditionalInfoTab
          handleInputChange={handleInputChange}
          profileData={profileData}
        />
      </Tabs>

     <div className="flex justify-end gap-4">
        <Button variant="outline" onClick={loadVendorData} disabled={saving}>
          Annuler
        </Button>
        <Button onClick={handleSave} disabled={saving} className="px-8">
          {saving ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin mr-2" />
              Enregistrement...
            </>
          ) : (
            "Enregistrer les modifications"
          )}
        </Button>
      </div>
    </div>
  );
}