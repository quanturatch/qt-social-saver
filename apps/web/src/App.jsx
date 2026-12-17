import { Route, Routes } from "react-router-dom";
import { Shell } from "./shell.jsx";
import { HomePage } from "./pages/Home.jsx";
import { DownloadPage } from "./pages/Download.jsx";
import { DocsPage } from "./pages/Docs.jsx";
import { DonatePage } from "./pages/Donate.jsx";
import { PrivacyPage, TermsPage } from "./pages/Legal.jsx";
import { MissingPage, Studio } from "./pages/Studio.jsx";
import { sitePages } from "./pages/catalog.js";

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
        {sitePages.map((page) => (
          <Route key={page.path} path={page.path} element={<Studio page={page} />} />
        ))}
        <Route path="*" element={<MissingPage />} />
      </Routes>
    </Shell>
  );
}
