import { CustomDataProvider } from "@dhis2/app-runtime";
import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App.jsx";

// Jest can't load react-snowfall (Christmas mode), so the test uses an empty component instead
jest.mock("react-snowfall", () => () => null);

it("renders without crashing", () => {
  const div = document.createElement("div");
  const root = createRoot(div);

  root.render(
    <CustomDataProvider>
      <App />
    </CustomDataProvider>,
  );
  root.unmount();
});
