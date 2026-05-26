import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../api/axios';
import StatusBadge from '../components/StatusBadge';
import { useAuth } from '../context/AuthContext';

const TrackApplication = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const [app, setApp] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchApplication = async () => {
      try {
        const response = await api.get(`/applications/${id}`);
        setApp(response.data);
      } catch (err) {
        console.error(err);
        setError(
          err.response?.data?.message || 
          'Failed to load application details.'
        );
      } finally {
        setLoading(false);
      }
    };
    fetchApplication();
  }, [id]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[calc(100vh-12rem)] space-y-3">
        <svg className="animate-spin h-10 w-10 text-blue-500" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
        </svg>
        <p className="text-slate-400 text-sm">Loading application detail...</p>
      </div>
    );
  }

  if (error || !app) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <div className="p-4 bg-rose-500/10 border border-rose-500/30 text-rose-400 text-sm rounded-lg mb-6 max-w-md mx-auto">
          {error || 'Application not found.'}
        </div>
        <Link
          to={user?.role === 'admin' ? '/admin' : '/dashboard'}
          className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-lg border border-slate-700 transition-all"
        >
          Return to Dashboard
        </Link>
      </div>
    );
  }

  // Helper values for the timeline
  const isPending = app.status === 'Pending';
  const isApproved = app.status === 'Approved';
  const isRejected = app.status === 'Rejected';

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
      {/* Background radial glow */}
      <div className="bg-glow top-20 left-10" />

      {/* Navigation header */}
      <div className="mb-8">
        <Link
          to={user.role === 'admin' ? '/admin' : '/dashboard'}
          className="inline-flex items-center text-xs font-semibold text-blue-400 hover:text-blue-300 mb-4 transition-all"
        >
          <svg className="w-4 h-4 mr-1.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
          Back to Dashboard
        </Link>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-extrabold text-white tracking-tight bg-gradient-to-r from-white via-slate-100 to-blue-400 bg-clip-text text-transparent">
              Application Tracker
            </h1>
            <p className="mt-1 text-sm text-slate-400">
              Admission Reference: <span className="font-mono text-slate-200 font-semibold">#ADM-{String(app.id).padStart(5, '0')}</span>
            </p>
          </div>
          <div>
            <StatusBadge status={app.status} />
          </div>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Side (Col span 2): Details and motivation statement */}
        <div className="lg:col-span-2 space-y-6">
          <div className="glass-card rounded-2xl p-6 space-y-6">
            <h2 className="text-base font-bold text-white border-b border-slate-800 pb-3">Academic Program Information</h2>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <p className="text-xs text-slate-500 uppercase tracking-wider font-semibold">Faculty</p>
                <p className="text-sm text-slate-200 mt-1 font-semibold">{app.faculty}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500 uppercase tracking-wider font-semibold">Target Program</p>
                <p className="text-sm text-blue-400 mt-1 font-semibold">{app.program}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500 uppercase tracking-wider font-semibold">Academic Level</p>
                <p className="text-sm text-slate-200 mt-1 font-semibold">{app.academic_level}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500 uppercase tracking-wider font-semibold">Submission Date</p>
                <p className="text-sm text-slate-200 mt-1 font-semibold">
                  {new Date(app.submitted_at).toLocaleDateString(undefined, {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                  })}
                </p>
              </div>
            </div>

            {user.role === 'admin' && (
              <div className="p-3 bg-slate-900/60 rounded-xl border border-slate-800 space-y-1">
                <p className="text-xs text-slate-400 font-semibold">Applicant Contact:</p>
                <p className="text-xs text-slate-300">Name: <span className="font-semibold text-slate-200">{app.applicant_name}</span></p>
                <p className="text-xs text-slate-300">Email: <span className="font-semibold text-slate-200">{app.applicant_email}</span></p>
              </div>
            )}
          </div>

          <div className="glass-card rounded-2xl p-6">
            <h2 className="text-base font-bold text-white border-b border-slate-800 pb-3 mb-4">Candidate Personal Motivation</h2>
            <div className="p-4 bg-slate-950/60 rounded-xl border border-slate-800/80">
              <p className="text-sm text-slate-300 leading-relaxed font-light whitespace-pre-wrap">
                {app.statement}
              </p>
            </div>
          </div>
        </div>

        {/* Right Side: Timeline & Conditional Decisions details */}
        <div className="space-y-6">
          <div className="glass-card rounded-2xl p-6">
            <h2 className="text-base font-bold text-white border-b border-slate-800 pb-3 mb-6">Processing Status Timeline</h2>
            
            <div className="space-y-8 relative before:absolute before:inset-y-0 before:left-3.5 before:w-0.5 before:bg-slate-800">
              {/* Step 1: Submitted */}
              <div className="flex items-start space-x-4 relative">
                <div className="w-8 h-8 rounded-full bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center z-10 shrink-0">
                  <svg className="w-4 h-4 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <div>
                  <h3 className="text-xs font-bold text-white">Application Submitted</h3>
                  <p className="text-[10px] text-slate-400 mt-1">Application files successfully stored on university servers.</p>
                </div>
              </div>

              {/* Step 2: Under Review */}
              <div className="flex items-start space-x-4 relative">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center z-10 shrink-0 border ${
                  isPending 
                    ? 'bg-amber-500/20 border-amber-500/40 animate-pulse text-amber-400' 
                    : 'bg-emerald-500/20 border-emerald-500/40 text-emerald-400'
                }`}>
                  {isPending ? (
                    <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                    </svg>
                  ) : (
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
                    </svg>
                  )}
                </div>
                <div>
                  <h3 className="text-xs font-bold text-white">Departmental Review</h3>
                  <p className="text-[10px] text-slate-400 mt-1">Faculty admissions panel evaluates credentials and motivations.</p>
                </div>
              </div>

              {/* Step 3: Decisions */}
              <div className="flex items-start space-x-4 relative">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center z-10 shrink-0 border ${
                  isApproved 
                    ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-400'
                    : isRejected 
                      ? 'bg-rose-500/20 border-rose-500/40 text-rose-400'
                      : 'bg-slate-900 border-slate-800 text-slate-600'
                }`}>
                  {isApproved ? (
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
                    </svg>
                  ) : isRejected ? (
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  ) : (
                    <span className="text-[10px] font-bold">3</span>
                  )}
                </div>
                <div>
                  <h3 className="text-xs font-bold text-white">Admission Decision</h3>
                  <p className="text-[10px] text-slate-400 mt-1">Final decision will be updated on approval or rejection.</p>
                </div>
              </div>
            </div>
          </div>

          {/* Conditional Decision Card */}
          <div className={`glass-card rounded-2xl p-6 border-l-4 ${
            isApproved 
              ? 'border-emerald-500' 
              : isRejected 
                ? 'border-rose-500' 
                : 'border-amber-500'
          }`}>
            <h3 className="text-sm font-bold text-white mb-2">Review Decision</h3>
            <p className="text-xs text-slate-300 leading-relaxed font-light">
              {isApproved && (
                <span className="text-emerald-400/90 font-medium">
                  🎉 **Congratulations!** Your application has been **Approved**. The university academic review panel has extended an offer of admission to you. Please check your email for the official enrollment letter and step-by-step instructions.
                </span>
              )}
              {isRejected && (
                <span className="text-rose-400/90">
                  ❌ **Unsuccessful.** We regret to inform you that your application has been **Rejected** for this intake. The selection process was highly competitive, and unfortunately, we cannot offer you a seat at this time. We wish you the best in your academic future.
                </span>
              )}
              {isPending && (
                <span className="text-amber-400/90">
                  ⏳ **Pending Department Review.** Your admission request is currently **Under Review**. The departmental admissions committee is reviewing your motivation statement and academic parameters.
                </span>
              )}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TrackApplication;
