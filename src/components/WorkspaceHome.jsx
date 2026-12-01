const CATEGORY_LABELS = {
  produce: "Produce",
  livestock: "Livestock",
  cotton: "Cotton",
  commodities: "Commodities",
  other: "Other",
};

function greeting() {
  const hour = new Date().getHours();
  if (hour < 12) {
    return "Good morning";
  }
  if (hour < 17) {
    return "Good afternoon";
  }
  return "Good evening";
}

export function productName(product) {
  return typeof product === "string" ? product : product?.name || "Product";
}

export function productDetails(product) {
  if (typeof product !== "object" || product == null) {
    return { detail: "Unit and price still open", price: "" };
  }
  const parts = [];
  if (product.unit) {
    parts.push(product.unit);
  }
  if (product.measurement != null) {
    parts.push(`${product.measurement} lb`);
  }
  return {
    detail: parts.length ? parts.join(" · ") : "Unit still open",
    price: product.price != null ? `$${Number(product.price).toFixed(2)}` : "",
  };
}

export function CropMark({ name }) {
  const key = name.toLowerCase();
  return (
    <span className={`crop-mark crop-${cropTone(key)}`} aria-hidden="true">
      <svg viewBox="0 0 64 64">
        {cropShape(key)}
      </svg>
    </span>
  );
}

export function cropTone(name) {
  if (name.includes("corn") || name.includes("squash")) return "gold";
  if (name.includes("tomato") || name.includes("peach") || name.includes("pepper")) return "clay";
  if (name.includes("blueberr")) return "dusk";
  if (name.includes("cattle") || name.includes("calf") || name.includes("hog") || name.includes("cotton")) return "earth";
  return "leaf";
}

function cropShape(name) {
  if (name.includes("corn")) {
    return (
      <>
        <rect x="26" y="8" width="6" height="48" rx="3" fill="#d7b56a" />
        <ellipse cx="32" cy="20" rx="12" ry="7" fill="#f0d48a" />
        <ellipse cx="32" cy="32" rx="13" ry="7" fill="#e2b84a" />
        <ellipse cx="32" cy="44" rx="12" ry="7" fill="#f0d48a" />
      </>
    );
  }
  if (name.includes("tomato")) {
    return (
      <>
        <circle cx="32" cy="36" r="16" fill="#c4523a" />
        <path d="M24 24c4 4 12 4 16 0 2 6-2 8-8 8s-10-2-8-8z" fill="#3f7a45" />
      </>
    );
  }
  if (name.includes("peach")) {
    return (
      <>
        <circle cx="32" cy="36" r="16" fill="#e39a62" />
        <path d="M32 20v28" stroke="#c47a48" strokeWidth="2" />
        <path d="M28 18c4 2 8 2 10-2" fill="none" stroke="#3f7a45" strokeWidth="2" />
      </>
    );
  }
  if (name.includes("watermelon")) {
    return (
      <>
        <path d="M10 38c6-16 38-16 44 0" fill="#2f6a3e" />
        <path d="M14 38c5-12 31-12 36 0" fill="#e26b6b" />
        <circle cx="26" cy="34" r="1.4" fill="#243127" />
        <circle cx="32" cy="32" r="1.4" fill="#243127" />
        <circle cx="38" cy="34" r="1.4" fill="#243127" />
      </>
    );
  }
  if (name.includes("pepper")) {
    return <path d="M34 14c8 6 14 16 8 30-8 6-16 2-16-8 2-8 2-16 8-22z" fill="#c4523a" />;
  }
  if (name.includes("squash")) {
    return <path d="M18 40c4-16 10-22 16-22 4 8 8 14 16 16-6 8-20 12-32 6z" fill="#e2b84a" />;
  }
  if (name.includes("blueberr")) {
    return (
      <>
        <circle cx="24" cy="36" r="8" fill="#4d6299" />
        <circle cx="38" cy="32" r="8" fill="#3d4d86" />
        <circle cx="32" cy="44" r="7" fill="#6d82b8" />
      </>
    );
  }
  if (name.includes("cabbage")) {
    return (
      <>
        <circle cx="32" cy="34" r="16" fill="#6fa36a" />
        <circle cx="32" cy="34" r="9" fill="#e5f0e2" />
        <circle cx="32" cy="34" r="4" fill="#2f6a3e" />
      </>
    );
  }
  if (name.includes("okra")) {
    return <path d="M32 10c6 10 10 18 8 34-6 8-12 4-12-6 2-10 2-20 4-28z" fill="#3f7a45" />;
  }
  if (name.includes("cucumber")) {
    return <path d="M14 36c8-14 28-16 36-4-8 12-26 14-36 4z" fill="#3f7a45" />;
  }
  if (name.includes("cotton")) {
    return (
      <>
        <circle cx="24" cy="30" r="8" fill="#f4f1e8" />
        <circle cx="38" cy="28" r="8" fill="#f4f1e8" />
        <circle cx="32" cy="40" r="8" fill="#f7f4ec" />
      </>
    );
  }
  return <path d="M32 12c10 8 14 16 10 30H22c-4-14 0-22 10-30z" fill="#2f6a3e" />;
}

function WorkspaceHome({ farmer, onProfile, onLogout, onClassic }) {
  const products = Array.isArray(farmer?.products) ? farmer.products : [];
  const firstName = (farmer?.fullName || "there").trim().split(" ")[0];
  const category = CATEGORY_LABELS[farmer?.businessCategory] || "Account";

  return (
    <div className="home-shell">
      <aside className="home-rail">
        <div className="home-brand">
          <span className="home-mark" aria-hidden="true">✳</span>
          <span>First Stop</span>
        </div>
        <nav>
          <button className="home-nav active" type="button">Home</button>
          <button className="home-nav" type="button" onClick={onProfile}>Profile</button>
          <span className="home-nav quiet">Farms</span>
          <span className="home-nav quiet">Shipments</span>
        </nav>
        <div className="home-farm">
          <strong>{farmer?.farmName || "Your farm"}</strong>
          <span>{category}</span>
        </div>
        <button className="home-leave" type="button" onClick={onLogout}>Log out</button>
      </aside>

      <main className="home-main">
        <header className="home-hero">
          <div>
            <p className="home-kicker">{category} · Georgia</p>
            <h1>{greeting()}, {firstName}.</h1>
            <p className="home-lead">
              {farmer?.farmName || "This farm"} is the desk for this account.
              The crops below are the ones already saved.
            </p>
          </div>
          <figure className="home-photo">
            <img src="/field-header.jpg" alt="Rows of a Georgia field in early light" />
          </figure>
        </header>

        <section className="home-block">
          <div className="home-section-head">
            <h2>What you ship</h2>
            <span>{products.length === 1 ? "1 crop" : `${products.length} crops`}</span>
          </div>
          {products.length === 0 ? (
            <p className="home-empty">No crops are saved on this account yet.</p>
          ) : (
            <ul className="home-crops">
              {products.map((product) => {
                const name = productName(product);
                const details = productDetails(product);
                return (
                  <li key={name} className={`crop-row crop-${cropTone(name.toLowerCase())}`}>
                    <CropMark name={name} />
                    <div>
                      <strong>{name}</strong>
                      <span>{details.detail}</span>
                    </div>
                    {details.price && <em>{details.price}</em>}
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <section className="home-split">
          <article>
            <span className="home-glyph" aria-hidden="true">
              <svg viewBox="0 0 64 40">
                <path d="M8 34V18L24 8l16 10v16" />
                <path d="M20 34v-9h8v9" />
              </svg>
            </span>
            <p className="home-kicker">Departure</p>
            <h2>No farm yet</h2>
            <p>
              A haul needs the place the truck leaves from.
              Farms are the next piece of setup, and none are saved.
            </p>
          </article>
          <article className="home-open">
            <span className="home-glyph" aria-hidden="true">
              <svg viewBox="0 0 64 40">
                <path d="M4 28c12-9 18-9 28 0s14 9 28 0" />
                <path d="M16 20h12" />
              </svg>
            </span>
            <p className="home-kicker">Hauls</p>
            <h2>No plan yet</h2>
            <p>
              Nothing has been planned. When a farm and a destination exist,
              a haul can compare the closest market with the one that leaves the most money.
            </p>
          </article>
        </section>

        <button className="home-classic" type="button" onClick={onClassic}>
          Use the earlier layout
        </button>
      </main>
    </div>
  );
}

export default WorkspaceHome;
