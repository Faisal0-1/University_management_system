import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';

const ManageIntakes = () => {
  const [intakes, setIntakes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Form states for creating new intake
  const [intakeName, setIntakeName] = useState('');
  const [year, setYear] = useState(new Date().getFullYear());
  const [deadline, setDeadline] = useState('');
  const [formLoading, setFormLoading] = useState(false);
  const [formSuccess, setFormSuccess] = useState('');
  const [formError, setFormError] = useState('');

  // Inline editing states
  const [editingId, setEditingId] = useState(null);
  const [editName, setEditName] = useState('');
  const [editYear, setEditYear] = useState('');
  const [editDeadline, setEditDeadline] = useState('');

  const fetchIntakes = async () => {
    try {
      const response = await api.get('/intakes');
      setIntakes(response.data);
    } catch (err) {
      console.error(err);
      setError('Failed to load intakes.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchIntakes();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setFormError('');
    setFormSuccess('');

    if (!intakeName || !year || !deadline) {
      setFormError('All fields are required.');
      return;
    }

    setFormLoading(true);
    try {
      const response = await api.post('/intakes', {
        intake_name: intakeName,
        year: parseInt(year),
        deadline
      });

      setFormSuccess('Intake created successfully!');
      setIntakeName('');
      setDeadline('');
      
      // Refresh list
      fetchIntakes();
    } catch (err) {
      console.error(err);
      setFormError(err.response?.data?.message || 'Failed to create intake.');
    } finally {
      setFormLoading(false);
    }
  };

  const startEdit = (intake) => {
    setEditingId(intake.id);
    setEditName(intake.intake_name);
    setEditYear(intake.year);
    // Format deadline date to YYYY-MM-DD for input field
    const formattedDate = new Date(intake.deadline).toISOString().split('T')[0];
    setEditDeadline(formattedDate);
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditName('');
    setEditYear('');
    setEditDeadline('');
  };

  const handleUpdate = async (id) => {
    if (!editName || !editYear || !editDeadline) {
      alert('All edit fields are required.');
      return;
    }

    try {
      await api.put(`/intakes/${id}`, {
        intake_name: editName,
        year: parseInt(editYear),
        deadline: editDeadline
      });

      // Update state locally
      setIntakes((prev) =>
        prev.map((it) =>
          it.id === id
            ? { ...it, intake_name: editName, year: parseInt(editYear), deadline: editDeadline }
            : it
        )
      );
      setEditingId(null);
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || 'Failed to update intake.');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to permanently delete this intake? Any applications tied to this year will remain, but the intake timeline will be removed.')) {
      return;
    }

    try {
      await api.delete(`/intakes/${id}`);
      setIntakes((prev) => prev.filter((it) => it.id !== id));
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || 'Failed to delete intake.');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 relative">
      <div className="bg-glow bottom-10 left-10" />

      {/* Navigation header */}
      <div className="mb-8">
        <Link to="/admin" className="inline-flex items-center text-xs font-semibold text-blue-400 hover:text-blue-300 mb-4 transition-all">
          <svg className="w-4 h-4 mr-1.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
          Back to Admin Dashboard
        </Link>
        <h1 className="text-3xl font-extrabold text-white tracking-tight bg-gradient-to-r from-white via-slate-100 to-blue-400 bg-clip-text text-transparent">
          Manage University Intakes
        </h1>
        <p className="mt-1.5 text-sm text-slate-400">
          Create, edit, and delete academic intakes and application deadlines.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Side: Create Intake Form */}
        <div className="glass-card rounded-2xl p-6 relative h-fit border-t border-blue-500/20">
          <h2 className="text-base font-bold text-white border-b border-slate-800 pb-3 mb-6">Create New Intake</h2>

          {formError && (
            <div className="mb-5 p-3.5 bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs rounded-lg flex items-center space-x-2">
              <span>{formError}</span>
            </div>
          )}

          {formSuccess && (
            <div className="mb-5 p-3.5 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs rounded-lg flex items-center space-x-2">
              <span>{formSuccess}</span>
            </div>
          )}

          <form onSubmit={handleCreate} className="space-y-5">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-2">
                Intake Name
              </label>
              <input
                type="text"
                value={intakeName}
                onChange={(e) => setIntakeName(e.target.value)}
                className="w-full px-4 py-2.5 rounded-lg glass-input text-slate-200 text-sm"
                placeholder="e.g. Fall Intake, Winter Intake"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-2">
                Academic Year
              </label>
              <input
                type="number"
                value={year}
                onChange={(e) => setYear(e.target.value)}
                min="2020"
                max="2050"
                className="w-full px-4 py-2.5 rounded-lg glass-input text-slate-200 text-sm"
                placeholder="2026"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-2">
                Application Deadline
              </label>
              <input
                type="date"
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
                className="w-full px-4 py-2.5 rounded-lg glass-input text-slate-200 text-sm"
                required
              />
            </div>

            <button
              type="submit"
              disabled={formLoading}
              className="w-full py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white text-sm font-semibold rounded-lg shadow-lg hover:shadow-blue-500/25 transition-all duration-300 disabled:opacity-50 cursor-pointer"
            >
              {formLoading ? 'Creating...' : 'Create Intake Period'}
            </button>
          </form>
        </div>

        {/* Right Side: List Intakes Grid with Inline Editing */}
        <div className="lg:col-span-2 glass-card rounded-2xl overflow-hidden">
          <div className="px-6 py-5 border-b border-slate-800/80 bg-slate-900/40">
            <h2 className="text-lg font-bold text-white">Active Intake Calendars</h2>
          </div>

          {loading ? (
            <div className="flex flex-col items-center justify-center py-20 space-y-3">
              <svg className="animate-spin h-10 w-10 text-blue-500" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
              <p className="text-slate-400 text-sm">Loading intake records...</p>
            </div>
          ) : error ? (
            <div className="p-8 text-center text-rose-400">{error}</div>
          ) : intakes.length === 0 ? (
            <div className="py-16 text-center text-slate-500">No active intakes registered.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-950/40 text-slate-400 text-xs font-semibold uppercase tracking-wider border-b border-slate-800/80">
                    <th className="px-6 py-4">Intake Name</th>
                    <th className="px-6 py-4">Academic Year</th>
                    <th className="px-6 py-4">Submission Deadline</th>
                    <th className="px-6 py-4 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 text-slate-300 text-sm">
                  {intakes.map((it) => (
                    <tr key={it.id} className="hover:bg-slate-900/10 transition-all">
                      {editingId === it.id ? (
                        /* EDIT MODE */
                        <>
                          <td className="px-6 py-3">
                            <input
                              type="text"
                              value={editName}
                              onChange={(e) => setEditName(e.target.value)}
                              className="px-2.5 py-1.5 rounded bg-slate-950 border border-slate-700 text-slate-200 text-xs w-full focus:outline-none focus:border-blue-500"
                            />
                          </td>
                          <td className="px-6 py-3">
                            <input
                              type="number"
                              value={editYear}
                              onChange={(e) => setEditYear(e.target.value)}
                              className="px-2.5 py-1.5 rounded bg-slate-950 border border-slate-700 text-slate-200 text-xs w-20 focus:outline-none focus:border-blue-500"
                            />
                          </td>
                          <td className="px-6 py-3">
                            <input
                              type="date"
                              value={editDeadline}
                              onChange={(e) => setEditDeadline(e.target.value)}
                              className="px-2.5 py-1.5 rounded bg-slate-950 border border-slate-700 text-slate-200 text-xs focus:outline-none focus:border-blue-500"
                            />
                          </td>
                          <td className="px-6 py-3">
                            <div className="flex items-center justify-center space-x-1.5">
                              <button
                                onClick={() => handleUpdate(it.id)}
                                className="px-2 py-1 bg-emerald-600 text-white rounded text-[10px] font-bold shadow-md cursor-pointer"
                              >
                                Save
                              </button>
                              <button
                                onClick={cancelEdit}
                                className="px-2 py-1 bg-slate-800 text-slate-300 rounded text-[10px] font-bold border border-slate-700 cursor-pointer"
                              >
                                Cancel
                              </button>
                            </div>
                          </td>
                        </>
                      ) : (
                        /* READ MODE */
                        <>
                          <td className="px-6 py-4 font-semibold text-white">{it.intake_name}</td>
                          <td className="px-6 py-4 font-semibold text-slate-300">{it.year}</td>
                          <td className="px-6 py-4 text-xs font-semibold text-indigo-400">
                            {new Date(it.deadline).toLocaleDateString(undefined, {
                              year: 'numeric',
                              month: 'long',
                              day: 'numeric'
                            })}
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex items-center justify-center space-x-2">
                              {/* Edit Button */}
                              <button
                                onClick={() => startEdit(it)}
                                className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-blue-400 rounded-lg border border-slate-700 transition-all cursor-pointer"
                                title="Edit Intake"
                              >
                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                </svg>
                              </button>
                              {/* Delete Button */}
                              <button
                                onClick={() => handleDelete(it.id)}
                                className="p-1.5 bg-slate-950 hover:bg-rose-600 text-slate-400 hover:text-white rounded-lg border border-slate-800 hover:border-rose-500 transition-all cursor-pointer"
                                title="Delete Intake"
                              >
                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                </svg>
                              </button>
                            </div>
                          </td>
                        </>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ManageIntakes;
