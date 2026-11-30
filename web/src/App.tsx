import { Link, Navigate, Outlet, Route, Routes } from "react-router";
import { Layout } from "./components/Layout";
import { PageHeader } from "./components/ui";
import { useI18n } from "./i18n";
import { useSession } from "./lib/session";
import { AccountsPage } from "./pages/AccountsPage";
import { SignInPage } from "./pages/SignInPage";
import { StatementPage } from "./pages/StatementPage";
import { TransferPage } from "./pages/TransferPage";
import { WebhooksPage } from "./pages/WebhooksPage";

function SignedIn() {
  return useSession() ? <Outlet /> : <Navigate to="/" replace />;
}

function Entrance() {
  return useSession() ? <Navigate to="/accounts" replace /> : <SignInPage />;
}

function NotFound() {
  const { t } = useI18n();
  return (
    <>
      <PageHeader title={t.notFoundTitle} lead="" />
      <Link to="/">{t.backHome}</Link>
    </>
  );
}

export function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Entrance />} />
        <Route element={<SignedIn />}>
          <Route path="/accounts" element={<AccountsPage />} />
          <Route path="/transfer" element={<TransferPage />} />
          <Route path="/statement" element={<StatementPage />} />
          <Route path="/webhooks" element={<WebhooksPage />} />
        </Route>
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Layout>
  );
}
