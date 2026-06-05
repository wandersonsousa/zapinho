import { Card } from "primereact/card";
import { Button } from "primereact/button";
import { useSelector } from "react-redux";
import type { RootState } from "../store";

export function App() {
  const initialized = useSelector((state: RootState) => state.app.initialized);

  return (
    <div
      style={{
        height: "100vh",
        display: "flex",
        flexDirection: "column",
        backgroundColor: "var(--surface-ground)",
      }}
    >
      <div
        style={{
          padding: "1rem",
          borderBottom: "1px solid var(--surface-border)",
          backgroundColor: "var(--surface-card)",
          display: "flex",
          alignItems: "center",
          gap: "0.5rem",
        }}
      >
        <i
          className="pi pi-whatsapp"
          style={{ fontSize: "1.5rem", color: "var(--green-400)" }}
        />
        <span
          style={{
            fontWeight: 700,
            fontSize: "1.1rem",
            color: "var(--text-color)",
          }}
        >
          Zapinho
        </span>
      </div>

      <div style={{ flex: 1, padding: "1rem", overflowY: "auto" }}>
        <Card>
          <p style={{ margin: 0, color: "var(--text-color-secondary)" }}>
            Side panel mounted successfully. Redux state:{" "}
            <strong>{initialized ? "Initialized" : "Not initialized"}</strong>
          </p>
          <div style={{ marginTop: "1rem" }}>
            <Button
              label="Test Side Panel"
              icon="pi pi-check"
              severity="success"
              style={{ width: "100%" }}
            />
          </div>
        </Card>
      </div>
    </div>
  );
}
