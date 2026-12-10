import React, { Suspense, lazy } from "react";
import { createRoot } from "react-dom/client";
import Portfolio from "./Portfolio";
import "./styles.css";
import "./glass.css";
const Shop = lazy(() => import("./ProjectShop"));
const Admin = lazy(() => import("./Admin"));
createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    {location.pathname.startsWith("/admin") ? (
      <Suspense fallback={<div className="loading">Opening studio…</div>}>
        <Admin />
      </Suspense>
    ) : /^\/projects\/?$/.test(location.pathname) ? (
      <Suspense fallback={<div className="loading">Opening projects…</div>}>
        <Shop />
      </Suspense>
    ) : (
      <Portfolio />
    )}
  </React.StrictMode>,
);
