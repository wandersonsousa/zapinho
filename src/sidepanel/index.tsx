import { render } from "preact";
import { Provider } from "react-redux";
import { PrimeReactProvider } from "primereact/api";
import { store } from "../store";
import { App } from "./App";

import "primereact/resources/themes/lara-dark-blue/theme.css";
import "primereact/resources/primereact.min.css";
import "primeicons/primeicons.css";

const root = document.getElementById("app");

if (root) {
  render(
    <PrimeReactProvider>
      <Provider store={store}>
        <App />
      </Provider>
    </PrimeReactProvider>,
    root
  );
}
