import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

const RouterContext = createContext({ path: "/", navigate: () => {} });

const currentPath = () =>
  window.location.pathname + window.location.search;

export function Router({ children }) {
  const [path, setPath] = useState(currentPath);

  useEffect(() => {
    const onPopState = () => setPath(currentPath());
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  const navigate = useCallback((to) => {
    if (to === currentPath()) return;
    window.history.pushState(null, "", to);
    setPath(currentPath());
    window.scrollTo(0, 0);
  }, []);

  return (
    <RouterContext.Provider value={{ path, navigate }}>
      {children}
    </RouterContext.Provider>
  );
}

export const useNavigate = () => useContext(RouterContext).navigate;
export const usePath = () => useContext(RouterContext).path;

export function Link({ to, children, className, title, onClick }) {
  const { navigate } = useContext(RouterContext);

  return (
    <a
      href={to}
      className={className}
      title={title}
      onClick={(e) => {
        e.preventDefault();
        onClick?.();
        navigate(to);
      }}
    >
      {children}
    </a>
  );
}

export function Routes({ children }) {
  const { path } = useContext(RouterContext);
  const pathname = path.split("?")[0];

  const routes = Array.isArray(children) ? children : [children];

  for (const route of routes) {
    if (route?.props?.path === pathname) return route.props.element;
  }

  const fallback = routes.find((route) => route?.props?.path === "*");
  return fallback ? fallback.props.element : null;
}

// Yalnız Routes daxilində istifadə olunur — render etmir, marşrut saxlayır.
export function Route() {
  return null;
}

export function Navigate({ to }) {
  const { navigate } = useContext(RouterContext);

  useEffect(() => {
    navigate(to);
  }, [navigate, to]);

  return null;
}
