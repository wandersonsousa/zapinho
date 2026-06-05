import { render, createPortal } from "preact/compat";
import { useState, useEffect, useRef } from "preact/hooks";
import { PrimeReactProvider } from "primereact/api";

// PrimeReact & PrimeIcons CSS will be bundled and injected by CRXJS into the host page
import "primereact/resources/themes/lara-dark-blue/theme.css";
import "primereact/resources/primereact.min.css";
import "primeicons/primeicons.css";

// Helper to inject a script file into the MAIN world
const injectMainWorldScript = (fileName: string): Promise<void> => {
  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = chrome.runtime.getURL(fileName);
    script.onload = () => {
      console.log(`[Zapinho] Programmatically injected ${fileName} successfully`);
      script.remove();
      resolve();
    };
    script.onerror = (err) => {
      console.error(`[Zapinho] Failed to programmatically inject ${fileName}:`, err);
      reject(err);
    };
    (document.head || document.documentElement).appendChild(script);
  });
};

// Inject the library and readiness listener sequentially
const injectScripts = async () => {
  try {
    await injectMainWorldScript("wppconnect-wa.js");
    await injectMainWorldScript("inject.js");
  } catch (err) {
    console.error("[Zapinho] Critical error during script injection:", err);
  }
};

injectScripts();

function ZapinhoContentApp() {
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(false);
  const [menuOpen, setMenuOpen] = useState<boolean>(false);
  const [headerButtonContainer, setHeaderButtonContainer] = useState<Element | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  // Monitor the DOM to locate the WhatsApp Web header button container
  useEffect(() => {
    const locateHeader = () => {
      // 1. Try finding by stable data-testid (modern UI)
      const header = document.querySelector('[data-testid="chatlist-header"]');
      if (header) {
        const buttonsContainer = header.querySelector('span[class*="flex"]') || header.querySelector('div[class*="flex"]');
        if (buttonsContainer) {
          setHeaderButtonContainer(buttonsContainer);
          return true;
        }
        // Fallback: search for any element sibling to a role="button" inside header
        const btn = header.querySelector('[role="button"]');
        if (btn && btn.parentElement) {
          setHeaderButtonContainer(btn.parentElement);
          return true;
        }
      }

      // 2. Try classic ID side header
      const sideHeader = document.querySelector('#side header');
      if (sideHeader) {
        const btn = sideHeader.querySelector('[role="button"]');
        if (btn && btn.parentElement) {
          setHeaderButtonContainer(btn.parentElement);
          return true;
        }
      }

      return false;
    };

    // Initial check
    if (locateHeader()) return;

    // Set up MutationObserver to locate the header as soon as WhatsApp Web loads
    const observer = new MutationObserver(() => {
      if (locateHeader()) {
        observer.disconnect();
      }
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true,
    });

    return () => observer.disconnect();
  }, []);

  // Listen to messages from the Extension action popup
  useEffect(() => {
    console.log("[Zapinho] Content script message listener registered");
    const handleMessage = (message: any, sender: any, sendResponse: any) => {
      console.log("[Zapinho] Content script received runtime message:", message);
      if (message.action === "TOGGLE_SIDEBAR") {
        setSidebarOpen((prev) => {
          const nextState = !prev;
          console.log("[Zapinho] Toggling sidebar. Old:", prev, "New:", nextState);
          return nextState;
        });
        if (sendResponse) {
          sendResponse({ success: true });
        }
      }
    };

    chrome.runtime.onMessage.addListener(handleMessage);
    return () => chrome.runtime.onMessage.removeListener(handleMessage);
  }, []);

  // Close the popup menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    };

    if (menuOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [menuOpen]);

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
    setMenuOpen(false);
  };

  const openDashboard = () => {
    chrome.runtime.sendMessage({ action: "OPEN_DASHBOARD" });
    setMenuOpen(false);
  };

  // Render the native-looking WhatsApp header button via Portal
  const renderHeaderButton = () => {
    if (!headerButtonContainer) return null;

    return createPortal(
      <div style={{ display: "inline-block", position: "relative" }} ref={menuRef}>
        {/* Injected icon styled to match WhatsApp Web native buttons */}
        <button
          onClick={() => setMenuOpen(!menuOpen)}
          title="Zapinho Automation"
          style={{
            background: "none",
            border: "none",
            borderRadius: "50%",
            width: "40px",
            height: "40px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            cursor: "pointer",
            outline: "none",
            color: "var(--icon-primary, #8696a0)",
            transition: "background-color 0.2s",
            margin: "0 2px",
          }}
          onMouseEnter={(e) => {
            (e.currentTarget as HTMLButtonElement).style.backgroundColor = "rgba(255, 255, 255, 0.08)";
          }}
          onMouseLeave={(e) => {
            (e.currentTarget as HTMLButtonElement).style.backgroundColor = "transparent";
          }}
        >
          <i className="pi pi-whatsapp" style={{ fontSize: "1.3rem", color: "var(--green-400, #25D366)" }} />
        </button>

        {/* Floating overlay menu (dropdown) */}
        {menuOpen && (
          <div
            style={{
              position: "absolute",
              top: "45px",
              right: "0",
              zIndex: 999999,
              width: "220px",
              backgroundColor: "var(--surface-overlay, #1f2d3d)",
              border: "1px solid var(--surface-border, #3f4b5b)",
              borderRadius: "6px",
              boxShadow: "0 4px 12px rgba(0, 0, 0, 0.4)",
              padding: "0.5rem 0",
              display: "flex",
              flexDirection: "column",
              fontFamily: "var(--font-family, inherit)",
            }}
          >
            <div
              style={{
                padding: "0.5rem 1rem",
                fontWeight: "bold",
                fontSize: "0.85rem",
                color: "var(--text-color-secondary, #8696a0)",
                borderBottom: "1px solid var(--surface-border, #3f4b5b)",
                marginBottom: "0.25rem",
              }}
            >
              Zapinho Controls
            </div>
            <button
              onClick={toggleSidebar}
              style={{
                background: "none",
                border: "none",
                textAlign: "left",
                padding: "0.6rem 1rem",
                color: "var(--text-color, #e9edef)",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                gap: "0.5rem",
                fontSize: "0.9rem",
              }}
              onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = "var(--surface-hover, rgba(255, 255, 255, 0.05))")}
              onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "transparent")}
            >
              <i className="pi pi-window-maximize" style={{ fontSize: "1rem" }} />
              {sidebarOpen ? "Close Sidebar" : "Open Sidebar"}
            </button>
            <button
              onClick={openDashboard}
              style={{
                background: "none",
                border: "none",
                textAlign: "left",
                padding: "0.6rem 1rem",
                color: "var(--text-color, #e9edef)",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                gap: "0.5rem",
                fontSize: "0.9rem",
              }}
              onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = "var(--surface-hover, rgba(255, 255, 255, 0.05))")}
              onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "transparent")}
            >
              <i className="pi pi-th-large" style={{ fontSize: "1rem" }} />
              Open Dashboard
            </button>
          </div>
        )}
      </div>,
      headerButtonContainer
    );
  };

  return (
    <>
      {/* Header Button Portal Injection */}
      {renderHeaderButton()}

      {/* Slide-out Sidebar Panel */}
      <div
        style={{
          position: "fixed",
          right: "0",
          top: "0",
          width: "380px",
          height: "100vh",
          backgroundColor: "var(--surface-card, #111b21)",
          borderLeft: "1px solid var(--surface-border, #222e35)",
          boxShadow: "-4px 0 16px rgba(0, 0, 0, 0.3)",
          zIndex: 99999,
          display: "flex",
          flexDirection: "column",
          fontFamily: "var(--font-family, sans-serif)",
          color: "var(--text-color, #e9edef)",
          transform: sidebarOpen ? "translateX(0)" : "translateX(100%)",
          transition: "transform 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
        }}
      >
        {/* Sidebar Header */}
        <div
          style={{
            padding: "1rem",
            borderBottom: "1px solid var(--surface-border, #222e35)",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
            <i className="pi pi-whatsapp" style={{ fontSize: "1.4rem", color: "var(--green-400, #25D366)" }} />
            <span style={{ fontWeight: 700, fontSize: "1.1rem" }}>Zapinho Panel</span>
          </div>
          <button
            onClick={() => setSidebarOpen(false)}
            style={{
              background: "none",
              border: "none",
              cursor: "pointer",
              color: "var(--text-color-secondary, #8696a0)",
              fontSize: "1.2rem",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              padding: "4px",
              borderRadius: "50%",
            }}
            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = "rgba(255, 255, 255, 0.08)")}
            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "transparent")}
          >
            <i className="pi pi-times" />
          </button>
        </div>

        {/* Sidebar Body */}
        <div style={{ flex: 1, padding: "1.25rem", overflowY: "auto" }}>
          <div
            style={{
              backgroundColor: "var(--surface-ground, #202c33)",
              border: "1px solid var(--surface-border, #222e35)",
              borderRadius: "6px",
              padding: "1rem",
              marginBottom: "1rem",
            }}
          >
            <h4 style={{ margin: "0 0 0.5rem 0", color: "var(--green-400, #25D366)" }}>Automation Control</h4>
            <p style={{ margin: 0, fontSize: "0.9rem", color: "var(--text-color-secondary, #8696a0)", lineHeight: "1.4" }}>
              Welcome to the Zapinho Sidebar! Use the dashboard to create automated campaign items, import CSV contacts, and setup triggers.
            </p>
          </div>

          <button
            onClick={openDashboard}
            style={{
              width: "100%",
              padding: "0.75rem",
              backgroundColor: "var(--primary-color, #3b82f6)",
              border: "none",
              borderRadius: "6px",
              color: "var(--primary-color-text, #ffffff)",
              fontWeight: "bold",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "0.5rem",
              fontSize: "0.95rem",
              transition: "filter 0.2s",
            }}
            onMouseEnter={(e) => (e.currentTarget.style.filter = "brightness(1.1)")}
            onMouseLeave={(e) => (e.currentTarget.style.filter = "brightness(1)")}
          >
            <i className="pi pi-th-large" />
            Manage Campaigns Dashboard
          </button>
        </div>

        {/* Sidebar Footer */}
        <div
          style={{
            padding: "0.75rem 1rem",
            borderTop: "1px solid var(--surface-border, #222e35)",
            textAlign: "center",
            fontSize: "0.8rem",
            color: "var(--text-color-secondary, #8696a0)",
          }}
        >
          Active and connected to WPPConnect
        </div>
      </div>
    </>
  );
}

// Mount the root container and boot the Preact content script
const initZapinhoContent = () => {
  console.log("[Zapinho] Attempting to initialize content script...");
  try {
    const container = document.createElement("div");
    container.id = "zapinho-root";
    document.body.appendChild(container);
    console.log("[Zapinho] Root container element appended to body");

    render(
      <PrimeReactProvider>
        <ZapinhoContentApp />
      </PrimeReactProvider>,
      container
    );
    console.log("[Zapinho] Preact content script mounted successfully");
  } catch (error) {
    console.error("[Zapinho] Error initializing content script:", error);
  }
};

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initZapinhoContent);
} else {
  initZapinhoContent();
}
