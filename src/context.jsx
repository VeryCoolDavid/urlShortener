import { getCurrentUser } from "./db/apiAuth";
import useFetch from "./hooks/use-fetch";
import { createContext, useContext, useEffect } from "react";

const urlContext = createContext();

const UrlProvider = ({ children }) => {
  const { data: user, loading, fn: fetchUser } = useFetch(getCurrentUser);
  const isAuthenticated = user?.role === "authenticated";
  useEffect(() => {
    fetchUser();
  }, []);
  return (
    <urlContext.Provider value={{ user, loading, fetchUser, isAuthenticated }}>
      {children}
    </urlContext.Provider>
  );
};

export const urlState = () => {
  return useContext(urlContext);
};
export default UrlProvider;
