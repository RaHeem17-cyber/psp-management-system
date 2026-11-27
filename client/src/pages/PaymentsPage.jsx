import { useEffect, useState } from "react";

const API_URL = import.meta.env.VITE_API_URL;

export default function PaymentsPage({ token }) {
  const [payments, setPayments] = useState([]);
  const [month, setMonth] = useState(new Date().getMonth() + 1);
  const [year, setYear] = useState(new Date().getFullYear());
  const [amount, setAmount] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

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
  throw new Error(
    data.message || `Request failed with status ${response.status}`
  );
 }

    return data;
  }

  async function loadPayments() {
    setLoading(true);
    setError("");

    try {
      const data = await apiRequest("/payments");
      setPayments(data.payments || []);
    } catch (err) {
    console.error("Load payments error:", err);
    setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (token) loadPayments();
  }, [token]);

  async function createPayment(event) {
    event.preventDefault();
    setError("");
    setMessage("");

    try {
      await apiRequest("/payments", {
        method: "POST",
        body: JSON.stringify({
          month: Number(month),
          year: Number(year),
          amount: Number(amount),
        }),
      });

      setAmount("");
      setMessage("Monthly payment record created.");
      await loadPayments();
    } catch (err) {
      setError(err.message);
    }
  }

  async function mockPay(id) {
    setError("");
    setMessage("");

    try {
      await apiRequest(`/payments/${id}/mock-pay`, {
        method: "PATCH",
      });

      setMessage("Mock payment marked as paid.");
      await loadPayments();
    } catch (err) {
      setError(err.message);
    }
  }

  if (!token) {
    return <div className="alert alert-warning">Please log in to view payments.</div>;
  }

  return (
    <section className="card shadow-sm mt-4">
      <div className="card-body">
        <h2 className="h4 mb-3">My Payments</h2>

        {message && <div className="alert alert-success">{message}</div>}
        {error && <div className="alert alert-danger">{error}</div>}

        <form onSubmit={createPayment} className="row g-3 mb-4">
          <div className="col-md-3">
            <label className="form-label" htmlFor="paymentMonth">
              Month
            </label>
            <select
              id="paymentMonth"
              className="form-select"
              value={month}
              onChange={(event) => setMonth(event.target.value)}
            >
              {Array.from({ length: 12 }, (_, index) => (
                <option key={index + 1} value={index + 1}>
                  {new Date(2000, index).toLocaleString("en", {
                    month: "long",
                  })}
                </option>
              ))}
            </select>
          </div>

          <div className="col-md-3">
            <label className="form-label" htmlFor="paymentYear">
              Year
            </label>
            <input
              id="paymentYear"
              type="number"
              className="form-control"
              min="2020"
              value={year}
              onChange={(event) => setYear(event.target.value)}
              required
            />
          </div>

          <div className="col-md-3">
            <label className="form-label" htmlFor="paymentAmount">
              Amount
            </label>
            <input
              id="paymentAmount"
              type="number"
              className="form-control"
              min="1"
              step="0.01"
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
              required
            />
          </div>

          <div className="col-md-3 d-flex align-items-end">
            <button className="btn btn-primary w-100" type="submit">
              Add payment
            </button>
          </div>
        </form>

        {loading ? (
          <p>Loading payments...</p>
        ) : payments.length === 0 ? (
          <p className="text-muted">No payment records yet.</p>
        ) : (
          <div className="table-responsive">
            <table className="table table-striped align-middle">
              <thead>
                <tr>
                  <th>Period</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Paid on</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {payments.map((payment) => (
                  <tr key={payment._id}>
                    <td>
                      {new Date(
                        payment.year,
                        payment.month - 1
                      ).toLocaleString("en", {
                        month: "long",
                        year: "numeric",
                      })}
                    </td>
                    <td>
                      ₦{Number(payment.amount).toLocaleString("en-NG")}
                    </td>
                    <td>
                      <span
                        className={`badge ${
                          payment.status === "paid"
                            ? "text-bg-success"
                            : "text-bg-warning"
                        }`}
                      >
                        {payment.status}
                      </span>
                    </td>
                    <td>
                      {payment.paidAt
                        ? new Date(payment.paidAt).toLocaleDateString()
                        : "—"}
                    </td>
                    <td>
                      {payment.status === "unpaid" && (
                        <button
                          className="btn btn-sm btn-outline-success"
                          onClick={() => mockPay(payment._id)}
                        >
                          Mock pay
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}