import React, { createContext, useCallback, useContext, useEffect, useState } from "react";

interface RouterContextValue {
  pathname: string;
  navigate: (to: string) => void;
}

const RouterContext = createContext<RouterContextValue>({
  pathname: "/",
  navigate: () => {},
});

const BASE = (
  (import.meta as unknown as { env?: { BASE_URL?: string } }).env?.BASE_URL ||
  "/"
).replace(/\/+$/, "");

function stripBase(rawPath: string): string {
  if (BASE && rawPath.startsWith(BASE)) {
    const rest = rawPath.slice(BASE.length);
    return rest.startsWith("/") ? rest : `/${rest}`;
  }
  return rawPath || "/";
}

function withBase(to: string): string {
  if (!BASE) return to;
  if (to === "/") return `${BASE}/`;
  if (to.startsWith("/") && !to.startsWith(`${BASE}/`) && to !== BASE) {
    return `${BASE}${to}`;
  }
  return to;
}

export const RouterProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [pathname, setPathname] = useState<string>(() =>
    stripBase(window.location.pathname || "/")
  );

  useEffect(() => {
    const onPopState = () => {
      setPathname(stripBase(window.location.pathname || "/"));
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  const navigate = useCallback((to: string) => {
    const [rawPath, rawSearch] = to.split("?");
    const cleanTo = stripBase(rawPath || "/");
    const fullPath = withBase(cleanTo);
    const nextUrl = rawSearch ? `${fullPath}?${rawSearch}` : fullPath;
    if (nextUrl === window.location.pathname + window.location.search) return;
    window.history.pushState({}, "", nextUrl);
    setPathname(cleanTo);
  }, []);

  return (
    <RouterContext.Provider value={{ pathname, navigate }}>
      {children}
    </RouterContext.Provider>
  );
};

export function useRouter() {
  return useContext(RouterContext);
}

export const RouteLink: React.FC<
  React.AnchorHTMLAttributes<HTMLAnchorElement> & { to: string }
> = ({ to, onClick, children, ...rest }) => {
  const { navigate } = useRouter();

  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e);
    if (
      e.defaultPrevented ||
      e.button !== 0 ||
      e.metaKey ||
      e.altKey ||
      e.ctrlKey ||
      e.shiftKey
    ) {
      return;
    }
    e.preventDefault();
    navigate(to);
  };

  return (
    <a href={withBase(to)} onClick={handleClick} {...rest}>
      {children}
    </a>
  );
};
