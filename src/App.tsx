import { BrowserRouter, Route, Routes } from "react-router";
import { ControlsProvider } from "@/components/providers/controls-provider";
import { PDFProvider } from "@/components/providers/pdf-provider";
import { HomePage } from "@/pages/HomePage";
import { NotFound } from "@/pages/NotFound";

export function App() {
  return (
    <ControlsProvider>
      <PDFProvider>
        <BrowserRouter>
          <Routes>
            <Route index element={<HomePage />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </PDFProvider>
    </ControlsProvider>
  );
}
