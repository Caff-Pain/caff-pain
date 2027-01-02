import { useEffect } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router";
import { Footer } from "./components/layout/Footer";
import { Header } from "./components/layout/Header";
import { TabBar } from "./components/layout/TabBar";
import { AfterPage } from "./features/after/AfterPage";
import { AnswersPage } from "./features/answers/AnswersPage";
import { QuestionPage } from "./features/answers/QuestionPage";
import { AuthProvider } from "./features/auth/AuthContext";
import { CallbackPage } from "./features/auth/CallbackPage";
import { LoginPage } from "./features/auth/LoginPage";
import { RequireAuth } from "./features/auth/RequireAuth";
import { SignupPage } from "./features/auth/SignupPage";
import { PenPage } from "./features/redpen/PenPage";
import { CatalogProvider } from "./features/catalog/CatalogContext";
import { CatalogStatus } from "./features/catalog/CatalogStatus";
import { BrandPage, BrandsPage, PickPage } from "./features/catalog/CatalogPages";
import { StatesPage } from "./features/catalog/StatesPage";
import type { AnswerSet, Catalog } from "./features/catalog/types";
import { HomePage } from "./features/home/HomePage";
import { LogPage } from "./features/log/LogPage";
import { SettingsPage } from "./features/profile/SettingsPage";
import { ContactPage } from "./features/site/ContactPage";
import { AboutPage, CriteriaPage, FaqPage, NotFoundPage } from "./features/site/InfoPages";
import { PrivacyPage, TermsPage } from "./features/site/LegalPages";

// catalog는 미리 만든 HTML에 들어 있는 음료 자료. 없으면 화면을 연 뒤에 불러온다
// answers는 질문 페이지의 HTML에 들어 있는 답변
export function App({ catalog, answers = null }: { catalog: Catalog | null; answers?: AnswerSet | null }) {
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
      <main id="main" tabIndex={-1} className="min-h-[60vh] outline-none">
        <CatalogStatus />
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/brands" element={<BrandsPage />} />
          <Route path="/brands/:id" element={<BrandPage />} />
          <Route path="/picks/:id" element={<PickPage />} />
          <Route path="/after" element={<AfterPage />} />
          <Route path="/after/:id" element={<AfterPage />} />
          <Route path="/log" element={<LogPage />} />
          <Route path="/answers" element={<AnswersPage />} />
          <Route path="/answers/:slug" element={<QuestionPage initial={answers} />} />
          <Route path="/pen" element={<PenPage />} />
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
          {/* 예전 주소 */}
          <Route path="/cup" element={<Navigate to="/" replace />} />
          <Route path="/app" element={<Navigate to="/" replace />} />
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
      <TabBar />
      </CatalogProvider>
    </AuthProvider>
  );
}
