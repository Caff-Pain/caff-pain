import { useEffect } from "react";
import { Route, Routes, useLocation } from "react-router";
import { Footer } from "./components/layout/Footer";
import { Header } from "./components/layout/Header";
import { AuthProvider } from "./features/auth/AuthContext";
import { CallbackPage } from "./features/auth/CallbackPage";
import { LoginPage } from "./features/auth/LoginPage";
import { RequireAuth } from "./features/auth/RequireAuth";
import { SignupPage } from "./features/auth/SignupPage";
import { CatalogProvider } from "./features/catalog/CatalogContext";
import { BrandPage, BrandsPage, PickPage } from "./features/catalog/CatalogPages";
import { SettingsPage } from "./features/profile/SettingsPage";
import { RecommendPage } from "./features/recommend/RecommendPage";
import { ContactPage } from "./features/site/ContactPage";
import { HomePage } from "./features/site/HomePage";
import { AboutPage, CriteriaPage, FaqPage, NotFoundPage } from "./features/site/InfoPages";
import { PrivacyPage, TermsPage } from "./features/site/LegalPages";

export function App() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <AuthProvider>
      <CatalogProvider>
      <a
        href="#main"
        className="sr-only z-50 bg-honey px-4 py-3 font-bold focus:not-sr-only focus:fixed focus:top-2 focus:left-2"
      >
        본문으로 건너뛰기
      </a>
      <Header />
      <main id="main" className="min-h-[60vh]">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/brands" element={<BrandsPage />} />
          <Route path="/brands/:id" element={<BrandPage />} />
          <Route path="/picks/:id" element={<PickPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/criteria" element={<CriteriaPage />} />
          <Route path="/faq" element={<FaqPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/terms" element={<TermsPage />} />
          <Route path="/privacy" element={<PrivacyPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/login/callback" element={<CallbackPage />} />
          <Route path="/signup" element={<SignupPage />} />
          <Route
            path="/app"
            element={
              <RequireAuth>
                <RecommendPage />
              </RequireAuth>
            }
          />
          <Route
            path="/app/settings"
            element={
              <RequireAuth>
                <SettingsPage />
              </RequireAuth>
            }
          />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>
      <Footer />
      </CatalogProvider>
    </AuthProvider>
  );
}
