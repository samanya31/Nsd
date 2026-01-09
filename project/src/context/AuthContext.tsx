import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { supabase } from '../lib/supabase';

interface AuthContextType {
  user: any;
  loading: boolean;
  loginWithPassword: (email: string, password: string) => Promise<void>;
  signUpWithGoogle: () => Promise<void>;
  setPassword: (password: string, username: string) => Promise<void>;
  logout: () => Promise<void>;
  needsPasswordSetup: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [needsPasswordSetup, setNeedsPasswordSetup] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      checkPasswordSetup(session?.user);
      setLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      checkPasswordSetup(session?.user);
    });

    return () => subscription.unsubscribe();
  }, []);

  const checkPasswordSetup = async (currentUser: any) => {
    if (!currentUser) {
      setNeedsPasswordSetup(false);
      return;
    }

    // Check if user has a username set (indicates password setup is complete)
    const hasUsername = currentUser.user_metadata?.username;
    const hasPasswordSet = currentUser.user_metadata?.password_set;
    
    // Check if user came from Google OAuth (identities array contains google)
    const isGoogleAuth = currentUser.identities?.some((identity: any) => identity.provider === 'google');
    
    // If user signed up with Google and doesn't have username/password set, they need to set it
    if (isGoogleAuth && (!hasUsername || !hasPasswordSet)) {
      setNeedsPasswordSetup(true);
    } else {
      setNeedsPasswordSetup(false);
    }
  };

  const signUpWithGoogle = async () => {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/dashboard/personal-details`,
      },
    });
    
    if (error) {
      console.error('Google sign up error:', error);
      throw error;
    }
  };

  const setPassword = async (password: string, username: string) => {
    if (!user) {
      throw new Error('No user logged in');
    }

    // Update user password
    const { error: passwordError } = await supabase.auth.updateUser({
      password: password,
    });

    if (passwordError) {
      console.error('Password update error:', passwordError);
      throw passwordError;
    }

    // Update user metadata with username
    const { error: metadataError } = await supabase.auth.updateUser({
      data: {
        username: username,
        password_set: true,
      },
    });

    if (metadataError) {
      console.error('Metadata update error:', metadataError);
      throw metadataError;
    }

    setNeedsPasswordSetup(false);
  };

  const loginWithPassword = async (email: string, password: string) => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      console.error('Login error:', error);
      throw error;
    }

    return data;
  };

  const logout = async () => {
    await supabase.auth.signOut();
    setNeedsPasswordSetup(false);
  };

  return (
    <AuthContext.Provider 
      value={{ 
        user, 
        loading, 
        loginWithPassword, 
        signUpWithGoogle, 
        setPassword,
        logout,
        needsPasswordSetup 
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
