import { useEffect, useState } from "react";
import AuthPage from "./components/AuthPage";
import Dashboard from "./components/Dashboard";
import Onboarding from "./components/Onboarding";
import ProductCatalog from "./components/ProductCatalog";
import ProductTerms from "./components/ProductTerms";
import Profile from "./components/Profile";
import WorkspaceHome from "./components/WorkspaceHome";
import "./components/WorkspaceHome.css";
import {
  clearSession,
  getCurrentFarmer,
  getToken,
  saveBusinessCategory,
  saveProductCatalog,
} from "./services/api";
import "./App.css";

function App() {
  const [currentPage, setCurrentPage] = useState("auth");
  const [farmer, setFarmer] = useState(null);
  const [ready, setReady] = useState(false);
  const [homeLayout, setHomeLayout] = useState("new");

  useEffect(() => {
    let cancelled = false;

    async function restoreSession() {
      if (!getToken()) {
        if (!cancelled) {
          setReady(true);
        }
        return;
      }

      try {
        const currentFarmer = await getCurrentFarmer();
        if (!cancelled) {
          setFarmer(currentFarmer);
          setCurrentPage(homePage(currentFarmer));
        }
      } catch {
        clearSession();
        if (!cancelled) {
          setFarmer(null);
          setCurrentPage("auth");
        }
      } finally {
        if (!cancelled) {
          setReady(true);
        }
      }
    }

    restoreSession();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleLogout = () => {
    clearSession();
    setFarmer(null);
    setCurrentPage("auth");
  };

  if (!ready) {
    return (
      <main className="auth-page">
        <section className="form-panel">
          <div className="auth-form-wrapper">
            <p>Checking your session...</p>
          </div>
        </section>
      </main>
    );
  }

  const loggedIn = Boolean(farmer?.id);

  return (
    <>
      {(!loggedIn || currentPage === "auth") && (
        <AuthPage
          onLoginSuccess={(loggedInFarmer) => {
            setFarmer(loggedInFarmer);
            setCurrentPage(homePage(loggedInFarmer));
          }}
        />
      )}

      {loggedIn && !farmer.businessCategory && (
        <Onboarding
          farmer={farmer}
          onLogout={handleLogout}
          onSaveCategory={async (businessCategory) => {
            const updatedFarmer = await saveBusinessCategory(businessCategory);
            setFarmer(updatedFarmer);
            setCurrentPage("catalog");
            return updatedFarmer;
          }}
        />
      )}

      {loggedIn && farmer.businessCategory && !farmer.catalogSaved && (
        <ProductCatalog
          farmer={farmer}
          onLogout={handleLogout}
          onSaveProducts={async (products) => {
            const updatedFarmer = await saveProductCatalog(products);
            setFarmer(updatedFarmer);
            setCurrentPage("details");
            return updatedFarmer;
          }}
        />
      )}

      {loggedIn && farmer.catalogSaved && !farmer.pricesSaved && (
        <ProductTerms
          farmer={farmer}
          onLogout={handleLogout}
          onSaveProducts={async (products) => {
            const updatedFarmer = await saveProductCatalog(products);
            setFarmer(updatedFarmer);
            setCurrentPage("dashboard");
            return updatedFarmer;
          }}
        />
      )}

      {loggedIn && farmer.catalogSaved && farmer.pricesSaved && currentPage === "dashboard" && (
        homeLayout === "classic" ? (
          <>
            <Dashboard
              farmer={farmer}
              onProfile={() => setCurrentPage("profile")}
              onLogout={handleLogout}
            />
            <button
              className="layout-return"
              type="button"
              onClick={() => setHomeLayout("new")}
            >
              Use the new home
            </button>
          </>
        ) : (
          <WorkspaceHome
            farmer={farmer}
            onProfile={() => setCurrentPage("profile")}
            onLogout={handleLogout}
            onClassic={() => setHomeLayout("classic")}
          />
        )
      )}

      {loggedIn && farmer.catalogSaved && farmer.pricesSaved && currentPage === "profile" && (
        <Profile
          farmer={farmer}
          onFarmerUpdated={setFarmer}
          onDashboard={() => setCurrentPage("dashboard")}
          onLogout={handleLogout}
        />
      )}
    </>
  );
}

function homePage(farmer) {
  if (!farmer?.businessCategory) {
    return "onboarding";
  }
  if (!farmer.catalogSaved) {
    return "catalog";
  }
  if (!farmer.pricesSaved) {
    return "details";
  }
  return "dashboard";
}

export default App;
