import { useState } from "react";

const CATEGORIES = [
  {
    id: "produce",
    title: "Produce",
    detail: "Vegetables, fruit, and other crops.",
  },
  {
    id: "livestock",
    title: "Livestock",
    detail: "Cattle, poultry, and other animals.",
  },
  {
    id: "cotton",
    title: "Cotton",
    detail: "Cotton and similar fiber crops.",
  },
  {
    id: "commodities",
    title: "Commodities",
    detail: "Grain and other commodity loads.",
  },
  {
    id: "other",
    title: "Other",
    detail: "A mix, or something not listed here.",
  },
];

function Onboarding({ farmer, onSaveCategory, onLogout }) {
  const [selected, setSelected] = useState(farmer?.businessCategory || "");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const handleContinue = async (event) => {
    event.preventDefault();

    if (!selected) {
      setError("Choose what you ship.");
      return;
    }

    setError("");
    setSaving(true);

    try {
      await onSaveCategory(selected);
    } catch (err) {
      if (err.status === 401) {
        onLogout();
        return;
      }
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <main className="auth-page">
      <section className="brand-panel">
        <div className="brand-logo">
          <span className="logo-icon">✳</span>
          <span>first stop</span>
        </div>

        <div className="brand-content">
          <span className="eyebrow">YOUR FARM SETUP</span>
          <h1>
            What do you
            <br />
            ship?
          </h1>
          <p>
            This sets up {farmer.farmName || "your farm"} for the loads
            you actually move. You can add the products next.
          </p>
        </div>

        <div className="brand-footer">
          <span>Built for farmers. Powered by smarter logistics.</span>
          <span>Georgia, USA</span>
        </div>
      </section>

      <section className="form-panel">
        <div className="auth-form-wrapper">
          <div className="form-heading">
            <span className="eyebrow">FIRST SIGN-IN</span>
            <h2>Choose your business</h2>
            <p>
              Welcome, {farmer.fullName}. Pick the category that fits
              most of your loads.
            </p>
          </div>

          <form onSubmit={handleContinue}>
            <div className="category-list">
              {CATEGORIES.map((category) => (
                <button
                  key={category.id}
                  type="button"
                  className={
                    selected === category.id
                      ? "category-option selected"
                      : "category-option"
                  }
                  onClick={() => {
                    setSelected(category.id);
                    setError("");
                  }}
                >
                  <strong>{category.title}</strong>
                  <span>{category.detail}</span>
                </button>
              ))}
            </div>

            {error && <p className="form-error">{error}</p>}

            <button className="submit-button" type="submit" disabled={saving}>
              {saving ? "Saving..." : "Continue"}
              {!saving && <span>→</span>}
            </button>
          </form>

          <div className="form-bottom">
            <button type="button" onClick={onLogout}>
              Log out
            </button>
          </div>
        </div>
      </section>
    </main>
  );
}

export default Onboarding;
