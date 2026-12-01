import { useState } from "react";

const STARTER_PRODUCTS = {
  produce: [
    "Cucumbers",
    "Sweet corn",
    "Tomatoes",
    "Peppers",
    "Squash",
    "Watermelons",
    "Blueberries",
    "Peaches",
    "Cabbage",
    "Onions",
  ],
  livestock: [
    "Cattle",
    "Calves",
    "Hogs",
    "Goats",
    "Sheep",
    "Chickens",
    "Turkeys",
    "Eggs",
    "Milk",
    "Honey",
  ],
  cotton: [
    "Cotton bales",
    "Cotton lint",
    "Cottonseed",
    "Cottonseed meal",
    "Cottonseed oil",
  ],
  commodities: [
    "Corn",
    "Soybeans",
    "Wheat",
    "Peanuts",
    "Oats",
    "Grain sorghum",
    "Rice",
    "Barley",
    "Canola",
    "Rye",
  ],
  other: [],
};

function ProductCatalog({ farmer, onSaveProducts, onLogout }) {
  const [products, setProducts] = useState(
    STARTER_PRODUCTS[farmer.businessCategory] || []
  );
  const [draft, setDraft] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const addProduct = () => {
    const name = draft.trim();
    if (!name) {
      setError("Enter a product name.");
      return;
    }
    if (products.some((product) => product.toLowerCase() === name.toLowerCase())) {
      setError("That product is already in the list.");
      return;
    }
    setProducts([...products, name]);
    setDraft("");
    setError("");
  };

  const handleContinue = async (event) => {
    event.preventDefault();
    if (products.length === 0) {
      setError("Add at least one product.");
      return;
    }

    setError("");
    setSaving(true);
    try {
      await onSaveProducts(products);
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
          <span className="eyebrow">YOUR PRODUCTS</span>
          <h1>
            Start with
            <br />
            your catalog.
          </h1>
          <p>
            These are common {farmer.businessCategory} products.
            Remove what you do not ship, and add what you do.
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
            <h2>Your product list</h2>
            <p>
              {farmer.farmName} can change this list before it is saved.
            </p>
          </div>

          <form onSubmit={handleContinue}>
            <div className="product-list">
              {products.length === 0 && (
                <p className="password-hint">No products yet. Add the first one below.</p>
              )}
              {products.map((product) => (
                <div className="product-row" key={product}>
                  <span>{product}</span>
                  <button
                    type="button"
                    onClick={() =>
                      setProducts(products.filter((item) => item !== product))
                    }
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>

            <label>Add a product</label>
            <div className="product-add">
              <input
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                placeholder="Product name"
              />
              <button type="button" onClick={addProduct}>
                Add
              </button>
            </div>

            {error && <p className="form-error">{error}</p>}

            <button className="submit-button" type="submit" disabled={saving}>
              {saving ? "Saving..." : "Save catalog"}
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

export default ProductCatalog;
