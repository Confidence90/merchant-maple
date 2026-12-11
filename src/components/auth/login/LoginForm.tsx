import { Button } from '@/components/ui/button';
import { FaSpinner } from 'react-icons/fa';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { TabsContent } from '@/components/ui/tabs';

interface LoginFormProps {
  fieldErrors: Record<string, string>;
  handleLogin: (e: React.FormEvent) => Promise<void>;
  handleLoginChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  loading: boolean;
  loginData: { email: string; password: string; };
  rememberMe: boolean;
  setRememberMe: React.Dispatch<React.SetStateAction<boolean>>;
}

export default function LoginForm({ fieldErrors, handleLogin, handleLoginChange, loading, loginData, rememberMe, setRememberMe }: LoginFormProps) {
  return (
    <TabsContent value="login">
      {fieldErrors.general && (
        <div className="mb-4 p-3 bg-red-100 text-red-700 rounded text-sm">
          {fieldErrors.general}
        </div>
      )}
    
      {/*<div className="mb-4 p-2 bg-blue-50 text-blue-700 text-sm rounded text-center">
        Mode : {rememberMe ? "Session persistante" : "Session temporaire"}
      </div>*/}
    
      <form onSubmit={handleLogin} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="login-email">Email</Label>
          <Input
            id="login-email"
            type="email"
            name="email"
            placeholder="votre@email.com"
            value={loginData.email}
            onChange={handleLoginChange}
            className={fieldErrors.email ? "border-red-500" : ""}
            required
          />
          {fieldErrors.email && <p className="text-red-500 text-sm">{fieldErrors.email}</p>}
        </div>
        <div className="space-y-2">
          <Label htmlFor="login-password">Mot de passe</Label>
          <Input
            id="login-password"
            type="password"
            name="password"
            placeholder="••••••••"
            value={loginData.password}
            onChange={handleLoginChange}
            className={fieldErrors.password ? "border-red-500" : ""}
            required
          />
          {fieldErrors.password && <p className="text-red-500 text-sm">{fieldErrors.password}</p>}
        </div>
        <div className="flex items-center justify-between">
          <label className="flex items-center space-x-2">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={() => setRememberMe(!rememberMe)}
              className="form-checkbox h-4 w-4 text-purple-600"
            />
            <span className="text-sm text-gray-600">Se souvenir de moi</span>
          </label>
        </div>
        <Button type="submit" className="w-full" disabled={loading}>
          {loading ? (
            <>
              <FaSpinner className="animate-spin mr-2" />
              Connexion...
            </>
          ) : (
            "Se connecter"
          )}
        </Button>
      </form>
    
      <div className="relative my-6">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-gray-300"></div>
        </div>
        <div className="relative flex justify-center text-sm">
          <span className="px-2 bg-white text-gray-500">Ou continuer avec</span>
        </div>
      </div>
    
      <div className="flex justify-center">
        <div id="signInDiv" className="flex items-center justify-center" />
      </div>
    </TabsContent>
  );
}
