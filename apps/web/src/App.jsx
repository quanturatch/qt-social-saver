import { Route, Routes } from "react-router-dom";
import { Shell } from "./shell.jsx";
import { HomePage } from "./pages/Home.jsx";
import { DownloadPage } from "./pages/Download.jsx";
import { DocsPage } from "./pages/Docs.jsx";
import { DonatePage } from "./pages/Donate.jsx";
import { PrivacyPage, TermsPage } from "./pages/Legal.jsx";

export function App() {
  return (
    <Shell>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/download" element={<DownloadPage />} />
        <Route path="/docs/*" element={<DocsPage />} />
        <Route path="/donate" element={<DonatePage />} />
        <Route path="/privacy" element={<PrivacyPage />} />
        <Route path="/terms" element={<TermsPage />} />
      </Routes>
    </Shell>
  );
}
