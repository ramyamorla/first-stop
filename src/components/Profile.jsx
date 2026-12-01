import { useEffect, useState } from "react";
import { updateFarmerProfile } from "../services/api";
import { CropMark, cropTone, productDetails, productName } from "./WorkspaceHome";

const CATEGORY_LABELS = {
  produce: "Produce",
  livestock: "Livestock",
  cotton: "Cotton",
  commodities: "Commodities",
  other: "Other",
};

function profileFromFarmer(farmer) {
  return {
    fullName: farmer?.fullName || "",
    farmName: farmer?.farmName || "",
    email: farmer?.email || "",
    phone: farmer?.phone || "",
  };
}

function Profile({ farmer, onFarmerUpdated, onDashboard, onLogout }) {
  const [editing, setEditing] = useState(false);
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [profile, setProfile] = useState(() => profileFromFarmer(farmer));
  const [originalProfile, setOriginalProfile] = useState(() => profileFromFarmer(farmer));

  useEffect(() => {
    if (editing) {
      return;
    }
    const nextProfile = profileFromFarmer(farmer);
    setProfile(nextProfile);
    setOriginalProfile(nextProfile);
  }, [farmer, editing]);

  const handleChange = (e) => {
    setProfile({
      ...profile,
      [e.target.name]: e.target.value,
    });
    setSaved(false);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    setSaved(false);

    try {
      const updatedFarmer = await updateFarmerProfile({
        fullName: profile.fullName.trim(),
        farmName: profile.farmName.trim(),
        email: profile.email.trim(),
        phone: profile.phone.trim(),
      });
      const nextProfile = profileFromFarmer(updatedFarmer);
      setProfile(nextProfile);
      setOriginalProfile(nextProfile);
      setEditing(false);
      setSaved(true);
      onFarmerUpdated(updatedFarmer);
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

  const handleCancel = () => {
    setProfile(originalProfile);
    setEditing(false);
    setSaved(false);
  };

  const category = CATEGORY_LABELS[farmer?.businessCategory] || "Account";
  const products = Array.isArray(farmer?.products) ? farmer.products : [];

  return (
    <div className="home-shell">
      <aside className="home-rail">
        <div className="home-brand">
          <span className="home-mark" aria-hidden="true">✳</span>
          <span>First Stop</span>
        </div>
        <nav>
          <button className="home-nav" type="button" onClick={onDashboard}>Home</button>
          <button className="home-nav active" type="button">Profile</button>
          <span className="home-nav quiet">Farms</span>
          <span className="home-nav quiet">Shipments</span>
        </nav>
        <div className="home-farm">
          <strong>{profile.farmName || "Your farm"}</strong>
          <span>{category}</span>
        </div>
        <button className="home-leave" type="button" onClick={onLogout}>Log out</button>
      </aside>

      <main className="home-main">
        <header className="home-hero desk-hero">
          <div>
            <p className="home-kicker">{category}</p>
            <h1>{profile.fullName || "Your profile"}</h1>
            <p className="home-lead">
              {profile.farmName || "This farm"} keeps the name, contact, and crops saved on this account.
            </p>
          </div>
        </header>

        <section className="desk-card">
          <div className="desk-head">
            <h2>Personal details</h2>
            {!editing && (
              <button className="desk-edit" type="button" onClick={() => setEditing(true)}>
                Edit
              </button>
            )}
          </div>

          <form onSubmit={handleSave}>
            <div className="desk-grid">
              <div className="desk-field">
                <label htmlFor="fullName">Full name</label>
                <input
                  id="fullName"
                  name="fullName"
                  value={profile.fullName}
                  onChange={handleChange}
                  disabled={!editing}
                  required
                />
              </div>
              <div className="desk-field">
                <label htmlFor="farmName">Farm name</label>
                <input
                  id="farmName"
                  name="farmName"
                  value={profile.farmName}
                  onChange={handleChange}
                  disabled={!editing}
                  required
                />
              </div>
              <div className="desk-field">
                <label htmlFor="email">Email</label>
                <input
                  id="email"
                  type="email"
                  name="email"
                  value={profile.email}
                  onChange={handleChange}
                  disabled={!editing}
                  required
                />
              </div>
              <div className="desk-field">
                <label htmlFor="phone">Phone</label>
                <input
                  id="phone"
                  type="tel"
                  name="phone"
                  value={profile.phone}
                  onChange={handleChange}
                  disabled={!editing}
                  placeholder="Phone number"
                />
              </div>
            </div>

            {editing && (
              <div className="desk-actions">
                <button className="desk-cancel" type="button" onClick={handleCancel}>
                  Cancel
                </button>
                <button className="desk-save" type="submit" disabled={saving}>
                  {saving ? "Saving..." : "Save"}
                </button>
              </div>
            )}
          </form>

          {error && <p className="form-error">{error}</p>}
          {saved && <p className="desk-note">Profile saved.</p>}
        </section>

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

        <section className="desk-card">
          <h2>Account</h2>
          <div className="account-lines">
            <div>
              <span>Type</span>
              <strong>Farmer</strong>
            </div>
            <div>
              <span>Status</span>
              <strong className="desk-note">Active</strong>
            </div>
            <div>
              <span>Farm</span>
              <strong>Not added yet</strong>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}

export default Profile;
