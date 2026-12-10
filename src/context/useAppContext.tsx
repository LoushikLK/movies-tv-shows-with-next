import { createContext, useContext, useEffect, useState } from "react";

const AppContext = createContext({});

type Props = {
  children: any;
};

export const AppContextProvider = ({ children }: Props) => {
  const [loading, setLoading] = useState(true);
  const [refetchUser, setRefetchUser] = useState(false);
  const [user, setUser] = useState<any>({
    _id: "",
    name: "",
    userName: "",
    email: "",
    phone: "",
    country: "",
  });

  useEffect(() => {
    let mounted = true;

    (async () => {
      try {
        setLoading(true);
        const response = await fetch("/api/user/self");
        if (!response.ok) {
          if (mounted) {
            setUser({
              _id: "",
              name: "",
              userName: "",
              email: "",
              phone: "",
              country: "",
            });
          }
          return;
        }
        const json = await response.json().catch(() => null);
        if (mounted) {
          setUser(
            json?.data && typeof json.data === "object"
              ? json.data
              : {
                  _id: "",
                  name: "",
                  userName: "",
                  email: "",
                  phone: "",
                  country: "",
                }
          );
        }
      } catch {
        if (mounted) {
          setUser({
            _id: "",
            name: "",
            userName: "",
            email: "",
            phone: "",
            country: "",
          });
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    })();

    return () => {
      mounted = false;
    };
  }, [refetchUser]);

  return (
    <AppContext.Provider
      value={{
        user,
        loading,
        refetchUser: () => {
          setRefetchUser((prev: any) => {
            return !prev;
          });
        },
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

const useAppContext = () => {
  const { user, refetchUser, loading } = useContext<any>(AppContext);

  return {
    user,
    refetchUser,
    loading,
  };
};

export default useAppContext;
