import { useState, useEffect } from "preact/hooks";
import { Button } from "primereact/button";
import { Card } from "primereact/card";

export function App() {
  const [isWhatsApp, setIsWhatsApp] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      const tab = tabs[0];
      if (tab?.url?.includes("web.whatsapp.com")) {
        setIsWhatsApp(true);
      }
      setLoading(false);
    });
  }, []);

  const handleToggleSidebar = async () => {
    setErrorMessage(null);
    console.log("[Zapinho] handleToggleSidebar initiated");
    try {
      const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
      const tab = tabs[0];
      if (tab?.id) {
        console.log("[Zapinho] Sending TOGGLE_SIDEBAR to tab:", tab.id);
        chrome.tabs.sendMessage(tab.id, { action: "TOGGLE_SIDEBAR" }, (response) => {
          if (chrome.runtime.lastError) {
            console.error("[Zapinho] Send message failed:", chrome.runtime.lastError.message);
            setErrorMessage("Recarregue a página do WhatsApp Web para aplicar as atualizações da extensão!");
          } else {
            console.log("[Zapinho] Toggle sidebar message acknowledged:", response);
          }
        });
      } else {
        console.error("[Zapinho] No active tab ID found");
        setErrorMessage("Erro: Nenhuma aba ativa encontrada.");
      }
    } catch (error: any) {
      console.error("[Zapinho] Exception inside handleToggleSidebar:", error);
      setErrorMessage("Erro de comunicação: " + error.message);
    }
  };

  const handleOpenDashboard = () => {
    chrome.runtime.sendMessage({ action: "OPEN_DASHBOARD" });
  };

  return (
    <div
      style={{
        width: "320px",
        padding: "1rem",
        backgroundColor: "var(--surface-ground)",
        color: "var(--text-color)",
        fontFamily: "var(--font-family)",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "0.5rem",
          marginBottom: "1rem",
          borderBottom: "1px solid var(--surface-border)",
          paddingBottom: "0.75rem",
        }}
      >
        <i
          className="pi pi-whatsapp"
          style={{ fontSize: "1.5rem", color: "var(--green-400)" }}
        />
        <span style={{ fontWeight: 700, fontSize: "1.2rem" }}>Zapinho</span>
      </div>

      <Card style={{ marginBottom: "1rem" }}>
        {!loading && !isWhatsApp && (
          <div
            style={{
              padding: "0.75rem",
              borderRadius: "var(--border-radius)",
              backgroundColor: "rgba(239, 68, 68, 0.1)",
              border: "1px solid var(--red-400)",
              color: "var(--red-400)",
              fontSize: "0.85rem",
              marginBottom: "1rem",
              display: "flex",
              alignItems: "center",
              gap: "0.5rem",
            }}
          >
            <i className="pi pi-exclamation-triangle" />
            <span>Abra o WhatsApp Web para usar o controle do sidebar.</span>
          </div>
        )}

        {errorMessage && (
          <div
            style={{
              padding: "0.75rem",
              borderRadius: "var(--border-radius)",
              backgroundColor: "rgba(239, 68, 68, 0.1)",
              border: "1px solid var(--red-400)",
              color: "var(--red-400)",
              fontSize: "0.85rem",
              marginBottom: "1rem",
              display: "flex",
              alignItems: "center",
              gap: "0.5rem",
            }}
          >
            <i className="pi pi-refresh" />
            <span>{errorMessage}</span>
          </div>
        )}

        <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
          <Button
            label="Abrir/Fechar Sidebar"
            icon="pi pi-window-maximize"
            className="p-button-success"
            disabled={loading || !isWhatsApp}
            onClick={handleToggleSidebar}
            style={{ width: "100%" }}
          />

          <Button
            label="Abrir Dashboard"
            icon="pi pi-th-large"
            className="p-button-secondary"
            onClick={handleOpenDashboard}
            style={{ width: "100%" }}
          />
        </div>
      </Card>

      <div style={{ textAlign: "center", fontSize: "0.75rem", color: "var(--text-color-secondary)" }}>
        Zapinho Automation Extension v1.0.0
      </div>
    </div>
  );
}
