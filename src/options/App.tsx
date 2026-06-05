import { Card } from "primereact/card";
import { Button } from "primereact/button";
import { useSelector } from "react-redux";
import type { RootState } from "../store";

export function App() {
  const initialized = useSelector((state: RootState) => state.app.initialized);

  return (
    <div className="p-4">
      <Card title="Zapinho Dashboard">
        <p className="m-0">
          Dashboard loaded successfully. Redux state:{" "}
          <strong>{initialized ? "Initialized" : "Not initialized"}</strong>
        </p>
        <div className="mt-3">
          <Button label="Test Button" icon="pi pi-check" />
        </div>
      </Card>
    </div>
  );
}
