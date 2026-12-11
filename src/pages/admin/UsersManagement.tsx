// src/pages/admin/UsersManagement.tsx - VERSION COMPLÈTE CORRIGÉE
import { useState } from "react";
import { RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { useUsersManagement } from "@/hooks/useUsersManagement";

// Types
import { LoadingSkeleton, StatsCards, UsersTable, type User } from '@/components/admin/users-management/UsersManagementParts';

export default function UsersManagement() {
  const [searchQuery, setSearchQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  
  const { users, stats, loading, error, refetch, updateUser } = useUsersManagement();
  const { toast } = useToast();

  // Filtrage des utilisateurs
  const filteredUsers = users.filter(user =>
    (user.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
     user.first_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
     user.last_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
     user.phone?.includes(searchQuery)) &&
    (roleFilter === "all" ? true : user.role === roleFilter) &&
    (statusFilter === "all" ? true : 
      statusFilter === "active" ? user.is_active :
      statusFilter === "inactive" ? !user.is_active : true)
  );

  // Actions sur les utilisateurs
  const handleUserAction = async (action: string, user: User) => {
    try {
      switch (action) {
        case 'activate':
          await updateUser(user.id, { is_active: true });
          toast({
            title: "✅ Utilisateur activé",
            description: `${user.email} a été activé avec succès.`,
          });
          break;
        
        case 'deactivate':
          await updateUser(user.id, { is_active: false });
          toast({
            title: "🚫 Utilisateur désactivé",
            description: `${user.email} a été désactivé.`,
          });
          break;
        
        case 'make_seller':
          await updateUser(user.id, { 
            role: 'seller',
            is_seller: true,
            is_seller_pending: false 
          });
          toast({
            title: "👑 Statut vendeur accordé",
            description: `${user.email} est maintenant vendeur.`,
          });
          break;
        
        case 'make_admin':
          await updateUser(user.id, { 
            role: 'admin',
            is_staff: true 
          });
          toast({
            title: "🛡️ Droits admin accordés",
            description: `${user.email} est maintenant administrateur.`,
          });
          break;
      }
    } catch (err) {
      toast({
        title: "❌ Erreur",
        description: "Impossible de réaliser cette action.",
        variant: "destructive",
      });
    }
  };

  const handleRefresh = () => {
    refetch({ 
      role: roleFilter !== "all" ? roleFilter : undefined,
      search: searchQuery || undefined 
    });
  };

  // Formatage de la date
  const formatDate = (dateString: string) => {
    try {
      return new Date(dateString).toLocaleDateString('fr-FR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
      });
    } catch {
      return 'Date invalide';
    }
  };

  if (loading) {
    return <LoadingSkeleton />;
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      {/* En-tête */}
      <div>
        <h1 className="text-3xl font-bold text-foreground mb-2">Gestion des Utilisateurs</h1>
        <p className="text-muted-foreground">
          {stats ? `${stats.total_users} utilisateur(s) sur la plateforme` : "Administrez les comptes utilisateurs"}
        </p>
      </div>

      {/* Message d'erreur */}
      {error && (
        <Card className="border-destructive bg-destructive/10">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-destructive font-medium">{error}</p>
                <p className="text-sm text-muted-foreground mt-1">
                  Vérifiez que vous avez les permissions administrateur et que les endpoints sont configurés.
                </p>
              </div>
              <Button variant="outline" onClick={handleRefresh}>
                <RefreshCw className="h-4 w-4 mr-2" />
                Réessayer
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Statistiques */}
      {stats && (
        <StatsCards stats={stats} />
      )}

      {/* Tableau des utilisateurs */}
      <UsersTable
        users={filteredUsers}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        roleFilter={roleFilter}
        setRoleFilter={setRoleFilter}
        statusFilter={statusFilter}
        setStatusFilter={setStatusFilter}
        onRefresh={handleRefresh}
        onUserAction={handleUserAction}
        formatDate={formatDate}
      />
    </div>
  );
}