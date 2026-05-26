import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import StatusBadge from '../components/StatusBadge';

const AdminDashboard = () => {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionLoading, setActionLoading] = useState(null); // Track id of application undergoing action

  const fetchApplications = async () => {
    try {
      const response = await api.get('/applications');
      setApplications(response.data);
    } catch (err) {
      console.error(err);
      setError('Failed to fetch applications. Make sure you are logged in as an administrator.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplications();
  }, []);

  const handleUpdateStatus = async (id, newStatus) => {
    setActionLoading({ id, type: newStatus });
    try {
      await api.put(`/applications/${id}/status`, { status: newStatus });
      // Update state locally
      setApplications((prev) =>
        prev.map((app) => (app.id === id ? { ...app, status: newStatus } : app))
      );
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || `Failed to update status to ${newStatus}`);
    } finally {
      setActionLoading(null);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to permanently delete this application? This action cannot be undone.')) {
      return;
    }

    setActionLoading({ id, type: 'delete' });
    try {
      await api.delete(`/applications/${id}`);
      // Remove from local state
      setApplications((prev) => prev.filter((app) => app.id !== id));
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || 'Failed to delete application.');
    } finally {
      setActionLoading(null);
    }
  };

  // Metrics
  const total = applications.length;
  const pending = applications.filter((app) => app.status === 'Pending').length;
  const approved = applications.filter((app) => app.status === 'Approved').length;
  const rejected = applications.filter((app) => app.status === 'Rejected').length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 relative">
      <div className="bg-glow top-10 right-10" />

      {/* Header section */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight bg-gradient-to-r from-white via-slate-100 to-blue-400 bg-clip-text text-transparent">
            Admin Admission Dashboard
          </h1>
          <p className="mt-1.5 text-sm text-slate-400">
            Secure control panel to evaluate admissions, approve/reject candidates, and manage university intakes.
          </p>
        </div>
        <Link
          to="/intakes"
          className="inline-flex items-center justify-center px-5 py-3 bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-500 hover:to-blue-500 text-white font-bold rounded-xl shadow-lg transition-all transform hover:-translate-y-0.5 cursor-pointer"
        >
          <svg className="w-5 h-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
          Configure Intakes
        </Link>
      </div>

      {/* Statistical Dashboard Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-5 mb-8">
        <div className="glass-card rounded-2xl p-5 border-l-4 border-slate-500">
          <h3 className="text-xs font-semibold text-slate-400">Total Applications</h3>
          <p className="text-2xl font-extrabold text-white mt-2">{total}</p>
        </div>
        <div className="glass-card rounded-2xl p-5 border-l-4 border-amber-500">
          <h3 className="text-xs font-semibold text-slate-400">Pending Review</h3>
          <p className="text-2xl font-extrabold text-white mt-2">{pending}</p>
        </div>
        <div className="glass-card rounded-2xl p-5 border-l-4 border-emerald-500">
          <h3 className="text-xs font-semibold text-slate-400">Approved Offers</h3>
          <p className="text-2xl font-extrabold text-white mt-2">{approved}</p>
        </div>
        <div className="glass-card rounded-2xl p-5 border-l-4 border-rose-500">
          <h3 className="text-xs font-semibold text-slate-400">Rejected Reviews</h3>
          <p className="text-2xl font-extrabold text-white mt-2">{rejected}</p>
        </div>
      </div>

      {/* Table Section */}
      <div className="glass-card rounded-2xl overflow-hidden mb-8">
        <div className="px-6 py-5 border-b border-slate-800/80 bg-slate-900/40">
          <h2 className="text-lg font-bold text-white">Review Portal : Admission Submissions</h2>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 space-y-3">
            <svg className="animate-spin h-10 w-10 text-blue-500" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
            </svg>
            <p className="text-slate-400 text-sm">Loading applications repository...</p>
          </div>
        ) : error ? (
          <div className="p-8 text-center text-rose-400">{error}</div>
        ) : applications.length === 0 ? (
          <div className="py-16 text-center text-slate-500">No applications registered in the system.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-950/40 text-slate-400 text-xs font-semibold uppercase tracking-wider border-b border-slate-800/80">
                  <th className="px-6 py-4">Applicant Detail</th>
                  <th className="px-6 py-4">Faculty & Program</th>
                  <th className="px-6 py-4">Decision Status</th>
                  <th className="px-6 py-4">Date Filed</th>
                  <th className="px-6 py-4 text-center">Manage Decision</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 text-slate-300 text-sm">
                {applications.map((app) => (
                  <tr key={app.id} className="hover:bg-slate-900/20 transition-all">
                    {/* User credentials */}
                    <td className="px-6 py-4">
                      <p className="font-semibold text-white">{app.applicant_name}</p>
                      <p className="text-xs text-slate-400 mt-0.5">{app.applicant_email}</p>
                      <span className="inline-block mt-1.5 font-mono text-[10px] text-slate-500 bg-slate-950 px-2 py-0.5 rounded border border-slate-850">
                        #ADM-{String(app.id).padStart(5, '0')}
                      </span>
                    </td>
                    {/* Program details */}
                    <td className="px-6 py-4">
                      <p className="font-semibold text-blue-400">{app.program}</p>
                      <p className="text-xs text-slate-400 mt-0.5">{app.faculty}</p>
                      <span className="inline-block mt-1 text-[10px] text-indigo-400 font-medium bg-indigo-500/10 px-2 py-0.5 rounded">
                        {app.academic_level}
                      </span>
                    </td>
                    {/* Badge */}
                    <td className="px-6 py-4">
                      <StatusBadge status={app.status} />
                    </td>
                    {/* Date */}
                    <td className="px-6 py-4 text-xs text-slate-400">
                      {new Date(app.submitted_at).toLocaleDateString(undefined, {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric'
                      })}
                    </td>
                    {/* Decision Actions */}
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-center space-x-2">
                        {/* Track detail link */}
                        <Link
                          to={`/applications/${app.id}`}
                          title="View Statement & Track Details"
                          className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg border border-slate-700 transition-all"
                        >
                          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                          </svg>
                        </Link>

                        {/* Approve */}
                        <button
                          onClick={() => handleUpdateStatus(app.id, 'Approved')}
                          disabled={app.status === 'Approved' || actionLoading?.id === app.id}
                          title="Approve Offer"
                          className="p-1.5 bg-emerald-600/10 hover:bg-emerald-600 text-emerald-400 hover:text-white rounded-lg border border-emerald-500/20 disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-emerald-400 transition-all cursor-pointer"
                        >
                          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 13l4 4L19 7" />
                          </svg>
                        </button>

                        {/* Reject */}
                        <button
                          onClick={() => handleUpdateStatus(app.id, 'Rejected')}
                          disabled={app.status === 'Rejected' || actionLoading?.id === app.id}
                          title="Reject Offer"
                          className="p-1.5 bg-rose-600/10 hover:bg-rose-600 text-rose-400 hover:text-white rounded-lg border border-rose-500/20 disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-rose-400 transition-all cursor-pointer"
                        >
                          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12" />
                          </svg>
                        </button>

                        {/* Delete */}
                        <button
                          onClick={() => handleDelete(app.id)}
                          disabled={actionLoading?.id === app.id}
                          title="Permanently Delete Application"
                          className="p-1.5 bg-slate-950/80 hover:bg-rose-600 text-slate-400 hover:text-white rounded-lg border border-slate-800 hover:border-rose-500 transition-all cursor-pointer"
                        >
                          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
