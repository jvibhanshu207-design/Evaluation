import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  GitBranch,
  BookOpen,
  Search,
  RefreshCw,
  AlertCircle,
  Star,
  GitFork,
  ExternalLink,
  Users,
  MapPin,
  Cpu,
  ChevronLeft,
  ChevronRight,
  Layers
} from 'lucide-react';
import { ENV } from '../config/env';
import { fetchWithRetry } from '../services/apiClient';
import { useDebounce } from '../hooks/useDebounce';
import { useToast } from   '../context/ToastContext';
import './PortalShared.css';

const FALLBACK_GITHUB = {
  profile: {
    login:  'gaearon',
    name:  'Dan Abramov',
    avatar_url:  'https://avatars.githubusercontent.com/u/810438?v=4',
    bio: 'Working on React, JavaScript tooling, and developer education.',
    location: 'London, UK',
    followers: 86500,
    following: 172, 
    public_repos: 268, 
    html_url: 'https://github.com/gaearon'
  },
  repos: [
    { id: 1, name:  'overreacted.io', description: 'Personal blog built with React and Next.js', stargazers_count: 7400, forks_count: 1450, language: 'JavaScript', updated_at: '2026-09-12T10:00:00Z', html_url: 'https://github.com/gaearon/overreacted.io' },
    { id: 2, name:  'whatthefuck.is', description: 'An opinionated glossary of computer science concepts', stargazers_count: 6800, forks_count: 340, language: 'TypeScript', updated_at: '2026-08-22T10:00:00Z', html_url: 'https://github.com/gaearon/whatthefuck.is' },
    { id: 3, name:  'react-hot-loader', description: 'Tweak React components in real time', stargazers_count: 12100, forks_count: 1520, language: 'JavaScript', updated_at: '2026-05-01T10:00:00Z', html_url: 'https://github.com/gaearon/react-hot-loader' },
    { id: 4, name:  'redux-devtools', description: 'DevTools for Redux with hot reloading & time travel', stargazers_count: 13800, forks_count: 1120, language: 'TypeScript', updated_at: '2026-06-15T10:00:00Z', html_url: 'https://github.com/reduxjs/redux-devtools' }
  ]
};

export default function DeveloperHubPage() {
  const { showToast } = useToast();
  const [activeTab, setActiveTab] = useState('github'); // 'github' | 'books' | 'config'

  // GitHub Profile Viewer State
  const [ghInput, setGhInput] = useState('gaearon');
  const debouncedGhUser = useDebounce(ghInput.trim(), 450);
  const [ghLoading, setGhLoading] = useState(false);
  const [ghError, setGhError] = useState('');
  const [ghProfile, setGhProfile] = useState(null);
  const [ghRepos, setGhRepos] = useState([]);
  const [ghUsingFallback, setGhUsingFallback] = useState(false);
  const [repoSort, setRepoSort] = useState('stars'); // 'stars' | 'updated' | 'name'
  const [repoLang, setRepoLang] = useState('All');
  const [repoVisible, setRepoVisible] = useState(4);

  // OpenLibrary Books REST Search State
  const [bookQuery, setBookQuery] = useState('react javascript');
  const debouncedBookQuery = useDebounce(bookQuery.trim(), 450);
  const [bookPage, setBookPage] = useState(1);
  const [booksLoading, setBooksLoading] = useState(false);
  const [booksError, setBooksError] = useState('');
  const [booksData, setBooksData] = useState([]);
  const [booksTotal, setBooksTotal] = useState(0);

  const loadGitHubProfile = useCallback(
    async (username) => {
      if (!username) return;
      setGhLoading(true);
      setGhError('');
      setGhUsingFallback(false);

      try {
        const [profile, repos] = await Promise.all([
          fetchWithRetry(`${ENV.GITHUB_API_URL}/users/${encodeURIComponent(username)}`),
          fetchWithRetry(`${ENV.GITHUB_API_URL}/users/${encodeURIComponent(username)}/repos?per_page=24&sort=updated`)
        ]);
        setGhProfile(profile);   
        setGhRepos(Array.isArray(repos) ? repos : []);
        setRepoVisible(4);
      } catch (err) {
        setGhError(err.message || 'Failed to fetch GitHub profile.');
        showToast({ 
          title: 'GitHub API Notice',
          message: err.message,
          type: 'error' 
        });
      } finally {
        setGhLoading(false); 
      }
    },
    [showToast]
  );

  useEffect(() => { 
    if (activeTab === 'github' && debouncedGhUser) {
      loadGitHubProfile(debouncedGhUser);
    }
  }, [activeTab, debouncedGhUser, loadGitHubProfile]);

  const loadOpenLibraryBooks = useCallback(async (q, page) => {
    if (!q) return;
    setBooksLoading(true);
    setBooksError('');
    try {
      const data = await fetchWithRetry(
        `${ENV.OPENLIBRARY_API_URL}/search.json?q=${encodeURIComponent(q)}&page=${page}&limit=6`
      );
      setBooksData(Array.isArray(data.docs) ? data.docs : []);
      setBooksTotal(Number(data.numFound || 0));
    } catch (err) {
      setBooksError(err.message || 'Failed to fetch OpenLibrary books.');
    } finally {
      setBooksLoading(false);
    }
  }, []);

  useEffect(() => {
    if (activeTab === 'books' && debouncedBookQuery) {
      loadOpenLibraryBooks(debouncedBookQuery, bookPage);
    }
  }, [activeTab, debouncedBookQuery, bookPage, loadOpenLibraryBooks]);

  const repoLanguages = useMemo(() => {
    const langs = ghRepos.map((r) => r.language).filter(Boolean);
    return ['All', ...Array.from(new Set(langs))];
  }, [ghRepos]);

  const sortedFilteredRepos = useMemo(() => {
    const filtered = ghRepos.filter((r) => repoLang === 'All' || r.language === repoLang);
    const copy = [...filtered];
    if (repoSort === 'stars') {
      copy.sort((a, b) => (b.stargazers_count || 0) - (a.stargazers_count || 0));
    } else if (repoSort === 'updated') {
      copy.sort((a, b) => new Date(b.updated_at) - new Date(a.updated_at));
    } else {
      copy.sort((a, b) => (a.name || '').localeCompare(b.name || ''));
    }
    return copy;
  }, [ghRepos, repoLang, repoSort]);

  const handleUseCachedFallback = () => {
    setGhProfile(FALLBACK_GITHUB.profile);
    setGhRepos(FALLBACK_GITHUB.repos);
    setGhError('');
    setGhUsingFallback(true);
    showToast({
      title: 'Offline Demo Snapshot Loaded',
      message: 'Showing cached GitHub profile data for offline demonstration.',
      type: 'info'
    });
  };

  return (
    <div className="portal-page">
      <div className="glass-panel portal-hero-banner">
        <div>
          <div className="page-tag">
            <GitBranch size={18} color="var(--cyan-accent)" />
            <span>Third-Party REST APIs • Retry • Debounce • Pagination</span>
          </div>
          <h1 className="page-title">
            Developer & <span className="gradient-text">REST API Hub</span>
          </h1>
          <p className="page-subtitle">
            Live third-party REST API integration using Fetch with retry backoff, debounced search, loading states, error recovery, sort/filter, and pagination.
          </p>
        </div>

        <div className="portal-action-row">
          {[
            { id: 'github', label: 'GitHub Profile Viewer', icon: GitBranch },
            { id: 'books', label: 'OpenLibrary Books API', icon: BookOpen },
            { id: 'config', label: 'Production Config', icon: Cpu }
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={activeTab === tab.id ? 'gradient-border-btn' : 'glass-btn'}
                style={{ padding: '9px 15px', fontSize: '0.84rem' }}
              >
                <Icon size={15} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* TAB 1: GITHUB PROFILE VIEWER */}
      {activeTab === 'github' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div className="glass-panel portal-card">
            <div className="portal-toolbar">
              <div className="portal-search-box" style={{ maxWidth: '420px' }}>
                <Search size={16} color="var(--text-muted)" />
                <input
                  type="text"
                  value={ghInput}
                  onChange={(e) => setGhInput(e.target.value)}
                  placeholder="Enter GitHub username (e.g., gaearon, torvalds, vercel)..."
                  aria-label="GitHub username search"
                />
              </div>

              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                {['gaearon', 'torvalds', 'yyx990803', 'vercel'].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setGhInput(preset)}
                    className="glass-btn"
                    style={{ padding: '6px 12px', fontSize: '0.78rem' }}
                  >
                    @{preset}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => loadGitHubProfile(ghInput.trim())}
                  className="glass-btn"
                  style={{ padding: '6px 12px', fontSize: '0.78rem' }}
                >
                  <RefreshCw size={13} />
                  <span>Refetch</span>
                </button>
              </div>
            </div>
          </div>

          {ghLoading && (
            <div className="glass-panel portal-card" style={{ textAlign: 'center', padding: '40px' }}>
              <RefreshCw size={28} color="var(--cyan-accent)" style={{ margin: '0 auto 10px', animation: 'spinSlow 1.4s linear infinite' }} />
              <div style={{ fontWeight: 700 }}>Fetching live GitHub REST API...</div>
              <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                GET {ENV.GITHUB_API_URL}/users/{debouncedGhUser} (with automatic retry & timeout)
              </div>
            </div>
          )}

          {!ghLoading && ghError && (
            <div className="glass-panel portal-card" style={{ borderColor: 'rgba(244, 63, 94, 0.4)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: 'var(--rose-accent)', fontWeight: 700 }}>
                <AlertCircle size={20} />
                <span>API Request Error</span>
              </div>
              <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>{ghError}</p>
              <div className="portal-action-row">
                <button
                  type="button"
                  onClick={() => loadGitHubProfile(ghInput.trim())}
                  className="gradient-border-btn"
                  style={{ padding: '8px 16px', fontSize: '0.84rem' }}
                >
                  <RefreshCw size={14} />
                  <span>Retry Request</span>
                </button>
                <button
                  type="button"
                  onClick={handleUseCachedFallback}
                  className="glass-btn"
                  style={{ padding: '8px 16px', fontSize: '0.84rem' }}
                >
                  <span>Load Cached Demo Snapshot</span>
                </button>
              </div>
            </div>
          )}

          {!ghLoading && !ghError && ghProfile && (
            <>
              <div className="glass-panel portal-card">
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '20px', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '18px', flexWrap: 'wrap' }}>
                    <img
                      src={ghProfile.avatar_url}
                      alt={ghProfile.login}
                      style={{ width: '78px', height: '78px', borderRadius: '50%', border: '2px solid var(--cyan-accent)', objectFit: 'cover' }}
                    />
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                        <h2 style={{ fontSize: '1.35rem', fontWeight: 800 }}>
                          {ghProfile.name || ghProfile.login}
                        </h2>
                        <span className="pill-badge badge-cyan">@{ghProfile.login}</span>
                        {ghUsingFallback && <span className="pill-badge badge-warning">Cached Demo Mode</span>}
                      </div>
                      <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', marginTop: '4px', maxWidth: '560px' }}>
                        {ghProfile.bio || 'GitHub developer profile'}
                      </p>
                      <div style={{ display: 'flex', gap: '16px', fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '8px', flexWrap: 'wrap' }}>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                          <Users size={14} color="var(--cyan-accent)" /> {Number(ghProfile.followers || 0).toLocaleString()} followers
                        </span>
                        <span>{ghProfile.public_repos} public repos</span>
                        {ghProfile.location && (
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                            <MapPin size={14} /> {ghProfile.location}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <a
                    href={ghProfile.html_url}
                    target="_blank"
                    rel="noreferrer"
                    className="gradient-border-btn"
                    style={{ padding: '9px 16px', fontSize: '0.84rem' }}
                  >
                    <span>View on GitHub</span>
                    <ExternalLink size={14} />
                  </a>
                </div>
              </div>

              <div className="glass-panel portal-card">
                <div className="portal-toolbar">
                  <h3 style={{ fontSize: '1.1rem', fontWeight: 800 }}>
                    Repositories ({sortedFilteredRepos.length})
                  </h3>
                  <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                    <select className="portal-select" style={{ width: 'auto' }} value={repoLang} onChange={(e) => setRepoLang(e.target.value)}>
                      {repoLanguages.map((lang) => (
                        <option key={lang} value={lang}>Language: {lang}</option>
                      ))}
                    </select>
                    <select className="portal-select" style={{ width: 'auto' }} value={repoSort} onChange={(e) => setRepoSort(e.target.value)}>
                      <option value="stars">Sort: Most Stars</option>
                      <option value="updated">Sort: Recently Updated</option>
                      <option value="name">Sort: Name (A–Z)</option>
                    </select>
                  </div>
                </div>

                <div className="portal-equal-grid">
                  {sortedFilteredRepos.slice(0, repoVisible).map((repo) => (
                    <div key={repo.id} className="glass-panel" style={{ padding: '18px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                        <a href={repo.html_url} target="_blank" rel="noreferrer" style={{ fontWeight: 800, color: 'var(--cyan-accent)', fontSize: '1rem' }}>
                          {repo.name}
                        </a>
                        {repo.language && <span className="pill-badge badge-purple">{repo.language}</span>}
                      </div>
                      <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', lineHeight: '1.5' }}>
                        {repo.description || 'No description provided.'}
                      </p>
                      <div style={{ display: 'flex', gap: '14px', fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: 'auto' }}>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', color: '#FBBF24' }}>
                          <Star size={13} fill="#FBBF24" /> {repo.stargazers_count}
                        </span>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                          <GitFork size={13} /> {repo.forks_count}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>

                {repoVisible < sortedFilteredRepos.length && (
                  <div style={{ textAlign: 'center', marginTop: '6px' }}>
                    <button
                      type="button"
                      onClick={() => setRepoVisible((v) => v + 4)}
                      className="glass-btn"
                    >
                      <Layers size={15} />
                      <span>Load More Repositories ({sortedFilteredRepos.length - repoVisible} left)</span>
                    </button>
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      )}

      {/* TAB 2: OPENLIBRARY REST API SEARCH */}
      {activeTab === 'books' && (
        <div className="glass-panel portal-card">
          <div className="portal-toolbar">
            <div className="portal-search-box" style={{ maxWidth: '420px' }}>
              <Search size={16} color="var(--text-muted)" />
              <input
                type="text"
                value={bookQuery}
                onChange={(e) => {
                  setBookQuery(e.target.value);
                  setBookPage(1);
                }}
                placeholder="Search OpenLibrary academic books..."
              />
            </div>
            <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
              Total Matches: {booksTotal.toLocaleString()}
            </span>
          </div>

          {booksLoading && (
            <div style={{ padding: '30px', textAlign: 'center', color: 'var(--text-secondary)' }}>
              Searching OpenLibrary REST API...
            </div>
          )}

          {!booksLoading && booksError && (
            <div style={{ padding: '16px', borderRadius: '12px', background: 'rgba(244,63,94,0.1)', border: '1px solid rgba(244,63,94,0.35)' }}>
              <p style={{ color: 'var(--rose-accent)', marginBottom: '10px', fontSize: '0.88rem' }}>{booksError}</p>
              <button type="button" onClick={() => loadOpenLibraryBooks(debouncedBookQuery, bookPage)} className="gradient-border-btn" style={{ padding: '7px 14px', fontSize: '0.82rem' }}>
                <RefreshCw size={14} />
                <span>Retry Books Query</span>
              </button>
            </div>
          )}

          {!booksLoading && !booksError && (
            <>
              <div className="portal-equal-grid">
                {booksData.map((b, idx) => (
                  <div key={b.key || idx} className="glass-panel" style={{ padding: '18px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    <span className="pill-badge badge-cyan" style={{ width: 'fit-content' }}>
                      {b.first_publish_year ? `Published ${b.first_publish_year}` : 'Reference Book'}
                    </span>
                    <h3 style={{ fontSize: '1rem', fontWeight: 800 }}>{b.title}</h3>
                    <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                      Author: {Array.isArray(b.author_name) ? b.author_name.slice(0, 2).join(', ') : 'Various'}
                    </p>
                  </div>
                ))}
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '8px' }}>
                <button
                  type="button"
                  disabled={bookPage <= 1}
                  onClick={() => setBookPage((p) => Math.max(1, p - 1))}
                  className="glass-btn"
                  style={{ opacity: bookPage <= 1 ? 0.45 : 1 }}
                >
                  <ChevronLeft size={15} />
                  <span>Prev Page</span>
                </button>
                <span style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>Page {bookPage}</span>
                <button
                  type="button"
                  disabled={booksData.length < 6}
                  onClick={() => setBookPage((p) => p + 1)}
                  className="glass-btn"
                  style={{ opacity: booksData.length < 6 ? 0.45 : 1 }}
                >
                  <span>Next Page</span>
                  <ChevronRight size={15} />
                </button>
              </div>
            </>
          )}
        </div>
      )}

      {/* TAB 3: PRODUCTION CONFIG & ARCHITECTURE */}
      {activeTab === 'config' && (
        <div className="portal-equal-grid">
          <div className="glass-panel portal-card">
            <h2 style={{ fontSize: '1.15rem', fontWeight: 800 }}>Environment Variables (`import.meta.env`)</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontFamily: 'var(--font-mono)', fontSize: '0.8rem' }}>
              <div>VITE_APP_NAME: <strong style={{ color: 'var(--cyan-accent)' }}>{ENV.APP_NAME}</strong></div>
              <div>VITE_APP_VERSION: <strong style={{ color: 'var(--cyan-accent)' }}>{ENV.APP_VERSION}</strong></div>
              <div>VITE_APP_ENV: <strong style={{ color: 'var(--emerald-accent)' }}>{ENV.APP_ENV}</strong></div>
              <div>VITE_API_TIMEOUT_MS: <strong>{ENV.API_TIMEOUT_MS}ms</strong></div>
              <div>VITE_API_MAX_RETRIES: <strong>{ENV.API_MAX_RETRIES}</strong></div>
              <div>VITE_GITHUB_API_URL: <strong>{ENV.GITHUB_API_URL}</strong></div>
              <div>VITE_OPENLIBRARY_API_URL: <strong>{ENV.OPENLIBRARY_API_URL}</strong></div>
            </div>
          </div>

          <div className="glass-panel portal-card">
            <h2 style={{ fontSize: '1.15rem', fontWeight: 800 }}>Performance & Deployment Readiness</h2>
            <ul style={{ paddingLeft: '18px', display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
              <li><strong>Code Splitting & Lazy Loading:</strong> All portal routes loaded dynamically via <code>React.lazy()</code> + <code>Suspense</code>.</li>
              <li><strong>Memoization:</strong> Core cards (<code>StatCard</code>, <code>CourseCard</code>) wrapped in <code>React.memo</code> with memoized selectors.</li>
              <li><strong>Error Resilience:</strong> Global <code>ErrorBoundary</code> + <code>fetchWithRetry</code> backoff client.</li>
              <li><strong>Deployment Configs:</strong> Ready for Vercel (<code>vercel.json</code>) and Netlify (<code>netlify.toml</code>) SPA rewrites.</li>
              <li><strong>Testing Suite:</strong> Jest + React Testing Library unit, integration, and UI tests via <code>npm test</code>.</li>
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}
