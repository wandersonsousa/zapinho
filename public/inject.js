console.log("[Zapinho] inject.js loaded in MAIN world");

if (typeof window.WPP !== "undefined") {
  window.WPP.webpack.onReady(() => {
    console.log("[Zapinho] WPP is ready in WhatsApp Web context!");
    window.postMessage({ type: "ZAPINHO_WPP_READY" }, "*");
  });
} else {
  console.error("[Zapinho] WPP global object not found in MAIN world");
}
