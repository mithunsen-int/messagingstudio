import React, { createContext, useContext, useState, useEffect } from "react";
import { MrsApi } from "@/utils/MrsApi";
import { MrsApiUser, User } from "@/utils/types";

// Define the context types with user
interface AuthContextType {
  isAuth: boolean;
  user: User | null;
  updateAuth: () => void;
  updateUser: (newUser: User | null) => void;
}

// Create the context with default values
const AuthContext = createContext<AuthContextType>({
  isAuth: false,
  user: null,
  updateAuth: () => {},
  updateUser: () => {},
});

// Custom hook to use the AuthContext
export const useAuth = (): AuthContextType => {
  return useContext(AuthContext);
};

// AuthProvider component
interface AuthProviderProps {
  children: React.ReactNode;
}

export const AuthProvider = ({ children }: AuthProviderProps): JSX.Element => {
  const [isAuth, setIsAuth] = useState<boolean>(MrsApi.isAuth());
  const [user, setUser] = useState<User | null>(null);

  const updateAuth = () => {
    setIsAuth(MrsApi.isAuth());
  };

  const updateUser = (newUser: User | null) => {
    setUser(newUser);
  };

  const updateBodyClass = () => {
    if (isAuth) {
      document.body.classList.add("auth");
    } else {
      document.body.classList.remove("auth");
    }
  };

  useEffect(() => {
    identifyUser();
  }, [MrsApi.token]);

  useEffect(() => {
    updateBodyClass();
  }, [isAuth]);

  const identifyUser = async () => {
    if (!isAuth) {
      return;
    }
    try {
      const fetchedUser = await MrsApi.getUser();
      setUser(fetchedUser as User);
      updateAuth();
      return fetchedUser
    } catch (e) {
      console.warn("logging out")
      await MrsApi.discardToken();
      setUser(null);
      updateAuth();
      updateBodyClass();
      await MrsApi.refreshClient();
      window.location.href = "/login";
      window.location.reload();
    }
  };

  return (
    <AuthContext.Provider value={{ isAuth, user, updateAuth, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
};