import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../api/axios';

const Apply = () => {
  const [program, setProgram] = useState('');
  const [faculty, setFaculty] = useState('');
  const [academicLevel, setAcademicLevel] = useState('Undergraduate');
  const [statement, setStatement] = useState('');
  const [intakes, setIntakes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadingIntakes, setLoadingIntakes] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const navigate = useNavigate();

  // Faculty and program presets for premium user experience
  const facultyPrograms = {
    'Faculty of Engineering and Technology': [
      'Computer Science',
      'Software Engineering',
      'Mechanical Engineering',
      'Electrical Engineering',
      'Data Science & AI'
    ],
    'Faculty of Business and Economics': [
      'Business Administration',
      'Finance & Accounting',
      'International Business',
      'Marketing & Digital Media'
    ],
    'Faculty of Humanities and Social Sciences': [
      'Psychology',
      'International Relations',
      'Digital Journalism',
      'English Literature'
    ],
    'Faculty of Science and Medicine': [
      'Biomedical Science',
      'Applied Mathematics',
      'Environmental Science'
    ]
  };

  useEffect(() => {
    // Fetch available intakes to show on the form
    const fetchIntakes = async () => {
      try {
        const response = await api.get('/intakes');
        setIntakes(response.data);
      } catch (err) {
        console.error('Error fetching intakes:', err);
      } finally {
        setLoadingIntakes(false);
      }
    };
    fetchIntakes();
  }, []);

  const handleFacultyChange = (e) => {
    const selectedFaculty = e.target.value;
    setFaculty(selectedFaculty);
    setProgram(''); // Reset program when faculty changes
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!faculty || !program || !academicLevel || !statement) {
      setError('Please fill in all application fields.');
      return;
    }

    if (statement.trim().split(/\s+/).length < 20) {
      setError('Your motivation statement must be at least 20 words.');
      return;
    }

    setLoading(true);
    try {
      await api.post('/applications', {
        program,
        faculty,
        academic_level: academicLevel,
        statement
      });
      setSuccess('Application submitted successfully!');
      setTimeout(() => {
        navigate('/dashboard');
      }, 1500);
    } catch (err) {
      console.error(err);
      setError(
        err.response?.data?.message || 
        'Failed to submit application. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  const wordCount = statement.trim() === '' ? 0 : statement.trim().split(/\s+/).length;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
      {/* Background radial glow */}
      <div className="bg-glow top-20 right-10" />

      <div className="mb-8">
        <Link to="/dashboard" className="inline-flex items-center text-xs font-semibold text-blue-400 hover:text-blue-300 mb-4 transition-all">
          <svg className="w-4 h-4 mr-1.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
          Back to Dashboard
        </Link>
        <h1 className="text-3xl font-extrabold text-white tracking-tight bg-gradient-to-r from-white via-slate-100 to-blue-400 bg-clip-text text-transparent">
          Submit Admission Application
        </h1>
        <p className="mt-1.5 text-sm text-slate-400">
          Enter your academic details, choose your target program, and write your personal statement.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Side: Application Form */}
        <div className="lg:col-span-2 glass-card rounded-2xl p-6 relative">
          {error && (
            <div className="mb-6 p-4 bg-rose-500/10 border border-rose-500/30 text-rose-400 text-sm rounded-lg flex items-center space-x-2">
              <svg className="h-5 w-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div className="mb-6 p-4 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-sm rounded-lg flex items-center space-x-2">
              <svg className="h-5 w-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span>{success}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Faculty Dropdown */}
            <div>
              <label className="block text-sm font-semibold text-slate-300 mb-2">
                Faculty / Department
              </label>
              <select
                value={faculty}
                onChange={handleFacultyChange}
                className="w-full px-4 py-2.5 rounded-lg glass-input text-slate-200"
                required
              >
                <option value="">-- Select Faculty --</option>
                {Object.keys(facultyPrograms).map((fac) => (
                  <option key={fac} value={fac}>
                    {fac}
                  </option>
                ))}
              </select>
            </div>

            {/* Program Dropdown */}
            <div>
              <label className="block text-sm font-semibold text-slate-300 mb-2">
                Academic Program
              </label>
              <select
                value={program}
                onChange={(e) => setProgram(e.target.value)}
                disabled={!faculty}
                className="w-full px-4 py-2.5 rounded-lg glass-input text-slate-200 disabled:opacity-50 disabled:cursor-not-allowed"
                required
              >
                <option value="">
                  {faculty ? '-- Select Program --' : 'Please select a faculty first'}
                </option>
                {faculty &&
                  facultyPrograms[faculty].map((prog) => (
                    <option key={prog} value={prog}>
                      {prog}
                    </option>
                  ))}
              </select>
            </div>

            {/* Academic Level */}
            <div>
              <label className="block text-sm font-semibold text-slate-300 mb-2">
                Academic Level
              </label>
              <div className="grid grid-cols-3 gap-2">
                {['Undergraduate', 'Postgraduate', 'Doctorate'].map((level) => (
                  <button
                    key={level}
                    type="button"
                    onClick={() => setAcademicLevel(level)}
                    className={`py-2 px-3 text-xs font-semibold rounded-lg border transition-all cursor-pointer ${
                      academicLevel === level
                        ? 'bg-blue-600/20 text-blue-400 border-blue-500/50 shadow-md shadow-blue-500/5'
                        : 'text-slate-400 border-slate-800 hover:border-slate-700 bg-slate-900/40 hover:bg-slate-900/60'
                    }`}
                  >
                    {level}
                  </button>
                ))}
              </div>
            </div>

            {/* Motivation Statement */}
            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="block text-sm font-semibold text-slate-300">
                  Motivation Statement
                </label>
                <span className={`text-[10px] ${wordCount >= 20 ? 'text-emerald-400 font-medium' : 'text-slate-500'}`}>
                  {wordCount} words (min 20)
                </span>
              </div>
              <textarea
                value={statement}
                onChange={(e) => setStatement(e.target.value)}
                rows="6"
                className="w-full px-4 py-3 rounded-lg glass-input text-slate-200 font-light resize-none leading-relaxed"
                placeholder="Describe your background, why you have chosen this program, and how it aligns with your future career goals..."
                required
              />
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold rounded-lg shadow-lg shadow-blue-500/20 hover:shadow-blue-500/35 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
            >
              {loading ? (
                <span className="flex items-center justify-center space-x-2">
                  <svg className="animate-spin h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  <span>Submitting Application...</span>
                </span>
              ) : (
                'Submit Application'
              )}
            </button>
          </form>
        </div>

        {/* Right Side: Intake Information Panel */}
        <div className="space-y-6">
          <div className="glass-card rounded-2xl p-6 border-l-4 border-indigo-500">
            <h2 className="text-base font-bold text-white mb-3">University Intakes</h2>
            <p className="text-xs text-slate-400 mb-4 leading-relaxed">
              Review current deadlines below. Ensure your documents are prepared before submitting.
            </p>
            {loadingIntakes ? (
              <div className="animate-pulse space-y-2">
                <div className="h-10 bg-slate-800 rounded-lg" />
                <div className="h-10 bg-slate-800 rounded-lg" />
              </div>
            ) : intakes.length === 0 ? (
              <p className="text-xs text-slate-500">No active intakes at this moment.</p>
            ) : (
              <div className="space-y-3">
                {intakes.map((it) => (
                  <div key={it.id} className="p-3 bg-slate-900/60 rounded-xl border border-slate-800">
                    <p className="text-xs font-semibold text-slate-200">{it.intake_name} ({it.year})</p>
                    <div className="flex justify-between items-center mt-2">
                      <span className="text-[10px] text-slate-500">Deadline:</span>
                      <span className="text-[10px] text-indigo-400 font-semibold bg-indigo-500/10 px-2 py-0.5 rounded-full">
                        {new Date(it.deadline).toLocaleDateString(undefined, {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric'
                        })}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="glass-card rounded-2xl p-6 border-l-4 border-slate-600">
            <h2 className="text-base font-bold text-white mb-2">Instructions</h2>
            <ul className="text-xs text-slate-400 space-y-2 list-disc list-inside leading-relaxed">
              <li>Choose a faculty to see its programs.</li>
              <li>Only one active application is recommended.</li>
              <li>Write a detailed motivation statement.</li>
              <li>The academic review panel will contact you shortly.</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Apply;
