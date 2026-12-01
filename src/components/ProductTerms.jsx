import { useState } from "react";

const DEFAULT_UNITS = {
  produce: "basket",
  livestock: "head",
  cotton: "bale",
  commodities: "bushel",
  other: "unit",
};

const UNIT_BY_NAME = {
  eggs: "dozen",
  milk: "gallon",
  honey: "jar",
};

function productName(product) {
  return typeof product === "string" ? product : product?.name || "";
}

function startingUnit(name, category) {
  return UNIT_BY_NAME[name.toLowerCase()] || DEFAULT_UNITS[category] || "unit";
}

function rowsFromFarmer(farmer) {
  return (farmer.products || []).map((product) => {
    const name = productName(product);
    const saved = typeof product === "object" ? product : {};
    return {
      name,
      unit: saved.unit || startingUnit(name, farmer.businessCategory),
      measurement: saved.measurement != null ? String(saved.measurement) : "",
      price: saved.price != null ? String(saved.price) : "",
    };
  });
}

function ProductTerms({ farmer, onSaveProducts, onLogout }) {
  const [rows, setRows] = useState(() => rowsFromFarmer(farmer));
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const updateRow = (name, field, value) => {
    setRows(rows.map((row) => (
      row.name === name ? { ...row, [field]: value } : row
    )));
    setError("");
  };

  const handleContinue = async (event) => {
    event.preventDefault();
    const products = [];

    for (const row of rows) {
      const unit = row.unit.trim();
      const measurement = Number(row.measurement);
      const price = Number(row.price);
      if (!unit) {
        setError(`Enter a unit for ${row.name}.`);
        return;
      }
      if (!Number.isFinite(measurement) || measurement <= 0) {
        setError(`Enter the pounds in one unit of ${row.name}.`);
        return;
      }
      if (!Number.isFinite(price) || price <= 0) {
        setError(`Enter a default price for ${row.name}.`);
        return;
      }
      products.push({
        name: row.name,
        unit,
        measurement,
        price,
      });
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
            Set the unit
            <br />
            and the price.
          </h1>
          <p>
            A basket of cucumbers, a head of cattle, and a small box
            for a restaurant are not the same thing.
          </p>
        </div>
        <div className="brand-footer">
          <span>Built for farmers. Powered by smarter logistics.</span>
          <span>Georgia, USA</span>
        </div>
      </section>

      <section className="form-panel">
        <div className="auth-form-wrapper wide">
          <div className="form-heading">
            <span className="eyebrow">FIRST SIGN-IN</span>
            <h2>Unit, weight, and price</h2>
            <p>
              For each product, set the unit, the pounds in one unit,
              and the default price.
            </p>
          </div>

          <form onSubmit={handleContinue}>
            <div className="product-list">
              {rows.map((row) => (
                <div className="term-row" key={row.name}>
                  <strong>{row.name}</strong>
                  <div className="term-fields">
                    <label>
                      Unit
                      <input
                        value={row.unit}
                        onChange={(event) => updateRow(row.name, "unit", event.target.value)}
                        aria-label={`Unit for ${row.name}`}
                      />
                    </label>
                    <label>
                      Pounds per unit
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={row.measurement}
                        onChange={(event) => updateRow(row.name, "measurement", event.target.value)}
                        aria-label={`Pounds per unit for ${row.name}`}
                      />
                    </label>
                    <label>
                      Price ($)
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={row.price}
                        onChange={(event) => updateRow(row.name, "price", event.target.value)}
                        aria-label={`Default price for ${row.name}`}
                      />
                    </label>
                  </div>
                </div>
              ))}
            </div>

            {error && <p className="form-error">{error}</p>}

            <button className="submit-button" type="submit" disabled={saving || rows.length === 0}>
              {saving ? "Saving..." : "Save units and prices"}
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

export default ProductTerms;
