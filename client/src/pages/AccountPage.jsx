
import { useEffect, useState } from "react";

const API_URL = import.meta.env.VITE_API_URL;

export default function AccountPage({ token }) {
  const [profile, setProfile] = useState({
    phone: "",
    dateOfBirth: "",
  });

  const [addresses, setAddresses] = useState([]);
  const [addressForm, setAddressForm] = useState({
    label: "",
    street: "",
    city: "",
    state: "",
    isPrimary: false,
  });

  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  async function apiRequest(path, options = {}) {
    const response = await fetch(`${API_URL}${path}`, {
      ...options,
      headers: {
        Authorization: `Bearer ${token}`,
        ...(options.body ? { "Content-Type": "application/json" } : {}),
        ...options.headers,
      },
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new Error(data.message || "Request failed.");
    }

    return data;
  }

  async function loadAccount() {
    setLoading(true);
    setError("");

    try {
      const [profileData, addressData] = await Promise.all([
        apiRequest("/profile"),
        apiRequest("/addresses"),
      ]);

      setProfile({
        phone: profileData.profile?.phone || "",
        dateOfBirth: profileData.profile?.dateOfBirth
          ? profileData.profile.dateOfBirth.slice(0, 10)
          : "",
      });

      setAddresses(addressData.addresses || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (token) loadAccount();
  }, [token]);

  async function saveProfile(event) {
    event.preventDefault();
    setMessage("");
    setError("");

    try {
      await apiRequest("/profile", {
        method: "PUT",
        body: JSON.stringify(profile),
      });

      setMessage("Profile saved successfully.");
    } catch (err) {
      setError(err.message);
    }
  }

  function updateAddressField(event) {
    const { name, value, type, checked } = event.target;

    setAddressForm((current) => ({
      ...current,
      [name]: type === "checkbox" ? checked : value,
    }));
  }

  async function saveAddress(event) {
    event.preventDefault();
    setMessage("");
    setError("");

    try {
      const path = editingId ? `/addresses/${editingId}` : "/addresses";
      const method = editingId ? "PUT" : "POST";

      await apiRequest(path, {
        method,
        body: JSON.stringify(addressForm),
      });

      setAddressForm({
        label: "",
        street: "",
        city: "",
        state: "",
        isPrimary: false,
      });

      setEditingId(null);
      setMessage(editingId ? "Address updated." : "Address added.");
      await loadAccount();
    } catch (err) {
      setError(err.message);
    }
  }

  function startEdit(address) {
    setEditingId(address._id);
    setAddressForm({
      label: address.label,
      street: address.street,
      city: address.city,
      state: address.state,
      isPrimary: address.isPrimary,
    });
  }

  async function setPrimary(id) {
    setMessage("");
    setError("");

    try {
      await apiRequest(`/addresses/${id}/primary`, {
        method: "PATCH",
      });

      setMessage("Primary address updated.");
      await loadAccount();
    } catch (err) {
      setError(err.message);
    }
  }

  async function deleteAddress(id) {
    if (!window.confirm("Delete this address?")) return;

    setMessage("");
    setError("");

    try {
      await apiRequest(`/addresses/${id}`, {
        method: "DELETE",
      });

      setMessage("Address deleted.");
      await loadAccount();
    } catch (err) {
      setError(err.message);
    }
  }

  if (!token) {
    return <div className="alert alert-warning">Please log in to view your account.</div>;
  }

  return (
    <main className="container account-page">
      <h1 className="mb-4">My Account</h1>

      {message && <div className="alert alert-success">{message}</div>}
      {error && <div className="alert alert-danger">{error}</div>}

      {loading ? (
        <p>Loading account...</p>
      ) : (
        <>
          <section className="card shadow-sm mb-4">
            <div className="card-body">
              <h2 className="h4">My Profile</h2>

              <form onSubmit={saveProfile}>
                <div className="mb-3">
                  <label className="form-label" htmlFor="phone">
                    Phone
                  </label>
                  <input
                    id="phone"
                    name="phone"
                    className="form-control"
                    value={profile.phone}
                    onChange={(event) =>
                      setProfile({ ...profile, phone: event.target.value })
                    }
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label" htmlFor="dateOfBirth">
                    Date of birth
                  </label>
                  <input
                    id="dateOfBirth"
                    name="dateOfBirth"
                    type="date"
                    className="form-control"
                    value={profile.dateOfBirth}
                    onChange={(event) =>
                      setProfile({
                        ...profile,
                        dateOfBirth: event.target.value,
                      })
                    }
                  />
                </div>

                <button className="btn btn-primary" type="submit">
                  Save profile
                </button>
              </form>
            </div>
          </section>

          <section className="card shadow-sm mb-4">
            <div className="card-body">
              <h2 className="h4">My Addresses</h2>

              {addresses.length === 0 ? (
                <p className="text-muted">You haven't added an address yet.</p>
              ) : (
                <div className="row g-3 mb-4">
                  {addresses.map((address) => (
                    <div className="col-md-6" key={address._id}>
                      <div className="border rounded p-3 h-100">
                        <div className="d-flex justify-content-between">
                          <strong>{address.label}</strong>
                          {address.isPrimary && (
                            <span className="badge text-bg-success">
                              Primary
                            </span>
                          )}
                        </div>

                        <p className="mb-2">
                          {address.street}, {address.city}, {address.state}
                        </p>

                        <div className="d-flex flex-wrap gap-2">
                          {!address.isPrimary && (
                            <button
                              className="btn btn-sm btn-outline-success"
                              type="button"
                              onClick={() => setPrimary(address._id)}
                            >
                              Set primary
                            </button>
                          )}

                          <button
                            className="btn btn-sm btn-outline-primary"
                            type="button"
                            onClick={() => startEdit(address)}
                          >
                            Edit
                          </button>

                          <button
                            className="btn btn-sm btn-outline-danger"
                            type="button"
                            onClick={() => deleteAddress(address._id)}
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <hr />

              <h3 className="h5">
                {editingId ? "Edit address" : "Add an address"}
              </h3>

              <form onSubmit={saveAddress}>
                {[
                  ["label", "Label"],
                  ["street", "Street"],
                  ["city", "City"],
                  ["state", "State"],
                ].map(([name, label]) => (
                  <div className="mb-3" key={name}>
                    <label className="form-label" htmlFor={name}>
                      {label}
                    </label>
                    <input
                      id={name}
                      name={name}
                      className="form-control"
                      value={addressForm[name]}
                      onChange={updateAddressField}
                      required
                      maxLength={150}
                    />
                  </div>
                ))}

                <div className="form-check mb-3">
                  <input
                    id="isPrimary"
                    name="isPrimary"
                    type="checkbox"
                    className="form-check-input"
                    checked={addressForm.isPrimary}
                    onChange={updateAddressField}
                  />
                  <label className="form-check-label" htmlFor="isPrimary">
                    Make this my primary address
                  </label>
                </div>

                <button className="btn btn-primary" type="submit">
                  {editingId ? "Update address" : "Add address"}
                </button>

                {editingId && (
                  <button
                    className="btn btn-outline-secondary ms-2"
                    type="button"
                    onClick={() => {
                      setEditingId(null);
                      setAddressForm({
                        label: "",
                        street: "",
                        city: "",
                        state: "",
                        isPrimary: false,
                      });
                    }}
                  >
                    Cancel edit
                  </button>
                )}
              </form>
            </div>
          </section>
        </>
      )}
    </main>
  );
}
