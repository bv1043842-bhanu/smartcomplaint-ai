
import React, { useEffect, useState } from 'react';
import { api } from './api.js';

const emptyForm = {
  customerName: '',
  email: '',
  complaint: ''
};

function formatDate(value) {
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short'
  }).format(new Date(value));
}

function ComplaintCard({ item, onDelete, deletingId }) {
  return (
    <article className="complaint-card">
      <div className="card-topline">
        <div>
          <h3>{item.customerName}</h3>
          <p className="muted">
            {item.email || 'No email provided'} · {formatDate(item.createdAt)}
          </p>
        </div>

        <button
          className="delete-button"
          onClick={() => onDelete(item._id)}
          disabled={deletingId === item._id}
          aria-label={`Delete complaint from ${item.customerName}`}
        >
          {deletingId === item._id ? 'Deleting…' : 'Delete'}
        </button>
      </div>

      <p className="complaint-copy">{item.complaint}</p>

      <div className="analysis">
        <div className="badges">
          <span className="badge category">
            {item.category}
          </span>

          <span className={`badge priority ${item.priority.toLowerCase()}`}>
            {item.priority}
          </span>
        </div>

        <p>
          <strong>AI summary:</strong> {item.summary}
        </p>
      </div>
    </article>
  );
}

export default function App() {
  const [form, setForm] = useState(emptyForm);
  const [complaints, setComplaints] = useState([]);
  const [loadingList, setLoadingList] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState('');
  const [errors, setErrors] = useState({});
  const [notice, setNotice] = useState('');

  async function loadComplaints() {
    setLoadingList(true);

    try {
      setComplaints(await api.listComplaints());
      setNotice('');
    } catch (error) {
      setNotice(error.message);
    } finally {
      setLoadingList(false);
    }
  }

  useEffect(() => {
    loadComplaints();
  }, []);

  function updateField(event) {
    const { name, value } = event.target;

    setForm((current) => ({
      ...current,
      [name]: value
    }));

    setErrors((current) => ({
      ...current,
      [name]: undefined
    }));
  }

  async function submit(event) {
    event.preventDefault();

    const nextErrors = {};

    if (form.customerName.trim().length < 2) {
      nextErrors.customerName =
        'Enter a name with at least 2 characters.';
    }

    if (
      form.email &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)
    ) {
      nextErrors.email = 'Enter a valid email address.';
    }

    if (form.complaint.trim().length < 10) {
      nextErrors.complaint =
        'Give enough detail (at least 10 characters).';
    }

    if (Object.keys(nextErrors).length) {
      return setErrors(nextErrors);
    }

    setSubmitting(true);
    setNotice('');

    try {
      const created = await api.createComplaint(form);

      setComplaints((items) => [created, ...items]);
      setForm(emptyForm);
      setErrors({});
    } catch (error) {
      setErrors(error.fields || {});
      setNotice(error.message);
    } finally {
      setSubmitting(false);
    }
  }

  async function deleteComplaint(id) {
    setDeletingId(id);
    setNotice('');

    try {
      await api.deleteComplaint(id);

      setComplaints((items) =>
        items.filter((item) => item._id !== id)
      );
    } catch (error) {
      setNotice(error.message);
    } finally {
      setDeletingId('');
    }
  }

  return (
    <main className="shell">
      <header className="hero">
        <div className="eyebrow">
          <span className="spark">✦</span>
          {' '}AI-powered operations
        </div>

        <h1>
          SmartComplaint <em>AI</em>
        </h1>

        <p>
          Turn incoming complaints into clear, prioritized
          work—without the manual sorting.
        </p>
      </header>

      <section
        className="workspace"
        aria-label="Complaint workspace"
      >
        <section className="form-panel">
          <div className="section-heading">
            <span>01</span>

            <div>
              <h2>Submit a complaint</h2>
              <p>
                AI will classify and summarize it
                before it is saved.
              </p>
            </div>
          </div>

          <form onSubmit={submit} noValidate>
            <label htmlFor="customerName">
              Customer name
            </label>

            <input
              id="customerName"
              name="customerName"
              value={form.customerName}
              onChange={updateField}
              maxLength="100"
              placeholder="e.g. Avery Singh"
              disabled={submitting}
            />

            {errors.customerName && (
              <small className="field-error">
                {errors.customerName}
              </small>
            )}

            <label htmlFor="email">
              Email <span>Optional</span>
            </label>

            <input
              id="email"
              name="email"
              type="email"
              value={form.email}
              onChange={updateField}
              maxLength="254"
              placeholder="avery@company.com"
              disabled={submitting}
            />

            {errors.email && (
              <small className="field-error">
                {errors.email}
              </small>
            )}

            <div className="label-row">
              <label htmlFor="complaint">
                What went wrong?
              </label>

              <span>{form.complaint.length}/5000</span>
            </div>

            <textarea
              id="complaint"
              name="complaint"
              value={form.complaint}
              onChange={updateField}
              maxLength="5000"
              placeholder="Describe the issue, its impact, and anything you have already tried…"
              disabled={submitting}
            />

            {errors.complaint && (
              <small className="field-error">
                {errors.complaint}
              </small>
            )}

            <button
              className="submit-button"
              type="submit"
              disabled={submitting}
            >
              {submitting
                ? 'Analyzing with AI…'
                : 'Classify & save complaint'}
              {' '}<span>→</span>
            </button>
          </form>

          {notice && (
            <div className="notice" role="alert">
              {notice}
            </div>
          )}
        </section>

        <section className="history-panel">
          <div className="history-header">
            <div className="section-heading">
              <span>02</span>

              <div>
                <h2>Complaint history</h2>

                <p>
                  {complaints.length} saved{' '}
                  {complaints.length === 1
                    ? 'complaint'
                    : 'complaints'}
                </p>
              </div>
            </div>

            <button
              className="refresh"
              onClick={loadComplaints}
              disabled={loadingList}
            >
              Refresh
            </button>
          </div>

          {loadingList ? (
            <div className="state-card">
              <i className="spinner" />
              Loading complaints…
            </div>
          ) : complaints.length === 0 ? (
            <div className="state-card">
              <div className="empty-icon">✓</div>

              <strong>No complaints yet</strong>

              <p>
                Submitted complaints will appear
                here with their AI analysis.
              </p>
            </div>
          ) : (
            <div className="complaint-list">
              {complaints.map((item) => (
                <ComplaintCard
                  key={item._id}
                  item={item}
                  onDelete={deleteComplaint}
                  deletingId={deletingId}
                />
              ))}
            </div>
          )}
        </section>
      </section>
    </main>
  );
}
