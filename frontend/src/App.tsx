import { useEffect } from "react";
import { Route, Routes, useLocation } from "react-router";
import { Footer } from "./components/layout/Footer";
import { Header } from "./components/layout/Header";
import { AfterPage } from "./features/after/AfterPage";
import { AnswersPage } from "./features/answers/AnswersPage";
import { AuthProvider } from "./features/auth/AuthContext";
import { CallbackPage } from "./features/auth/CallbackPage";
import { LoginPage } from "./features/auth/LoginPage";
import { RequireAuth } from "./features/auth/RequireAuth";
import { SignupPage } from "./features/auth/SignupPage";
import { CatalogProvider } from "./features/catalog/CatalogContext";
import { CatalogStatus } from "./features/catalog/CatalogStatus";
import { BrandPage, BrandsPage, PickPage } from "./features/catalog/CatalogPages";
import { StatesPage } from "./features/catalog/StatesPage";
import type { Catalog } from "./features/catalog/types";
import { CupPage } from "./features/cup/CupPage";
import { SettingsPage } from "./features/profile/SettingsPage";
import { RecommendPage } from "./features/recommend/RecommendPage";
import { ContactPage } from "./features/site/ContactPage";
import { HomePage } from "./features/site/HomePage";
import { AboutPage, CriteriaPage, FaqPage, NotFoundPage } from "./features/site/InfoPages";
import { PrivacyPage, TermsPage } from "./features/site/LegalPages";

// catalog는 미리 만든 HTML에 들어 있는 음료 자료. 없으면 화면을 연 뒤에 불러온다
export function App({ catalog }: { catalog: Catalog | null }) {
  const { pathname, state } = useLocation();
  useEffect(() => {
    if (!(state as { keepScroll?: boolean } | null)?.keepScroll) window.scrollTo(0, 0);
  }, [pathname, state]);

  return (
    <AuthProvider>
      <CatalogProvider initial={catalog}>
      <a
        href="#main"
        className="sr-only z-50 bg-honey px-4 py-3 font-bold focus:not-sr-only focus:fixed focus:top-2 focus:left-2"
      >
        본문으로 건너뛰기
      </a>
      <Header />
      <main id="main" className="min-h-[60vh]">
        <CatalogStatus />
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/brands" element={<BrandsPage />} />
          <Route path="/brands/:id" element={<BrandPage />} />
          <Route path="/picks/:id" element={<PickPage />} />
          <Route path="/after" element={<AfterPage />} />
          <Route path="/after/:id" element={<AfterPage />} />
          <Route path="/cup" element={<CupPage />} />
          <Route path="/answers" element={<AnswersPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/criteria" element={<CriteriaPage />} />
          <Route path="/faq" element={<FaqPage />} />
          <Route path="/states" element={<StatesPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/terms" element={<TermsPage />} />
          <Route path="/privacy" element={<PrivacyPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/login/callback" element={<CallbackPage />} />
          <Route path="/signup" element={<SignupPage />} />
          <Route
            path="/app/:tab?"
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
