import React, { Suspense, lazy } from "react";
import { createRoot } from "react-dom/client";
import Portfolio from "./Portfolio";
import "./styles.css";
const Admin = lazy(() => import("./Admin"));
createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    {location.pathname.startsWith("/admin") ? (
      <Suspense fallback={<div className="loading">Opening studio…</div>}>
        <Admin />
      </Suspense>
    ) : (
      <Portfolio />
    )}
  </React.StrictMode>,
);
