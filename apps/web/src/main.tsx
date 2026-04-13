import React from "react";
import ReactDOM from "react-dom/client";
import "@kds/ui/styles.css";
import "./app.css";
import { ComparisonComponentsScreen } from "./screens/comparison-components/ComparisonComponentsScreen";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <ComparisonComponentsScreen />
  </React.StrictMode>
);
