import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Search, ArrowRight } from 'lucide-react';

import { useLanding } from '../hooks/useLanding';

import { getClassification, TIER_INFO } from '../data/companyClassification';
import CompanyLogo from '../components/ui/CompanyLogo';
import TierBadge from '../components/ui/TierBadge';
import Skeleton from '../components/ui/Skeleton';
import { staggerContainer, cardItem, fadeUp } from '../lib/animations';
import './Landing.css';

const POPULAR_SEARCHES = ['Google', 'Amazon', 'Meta', 'Array'];
const INDEX_COMPANIES = ['google', 'amazon', 'meta', 'microsoft'];

export default function Landing() {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');

  // ── TanStack Query — all three queries run in parallel, cached 10 min ──
  const { stats, featured, allCompanies, loading, companiesLoading } = useLanding();
  const indexCompanies = INDEX_COMPANIES.map(slug => featured.find(company => company.slug === slug)).filter(Boolean);

  useEffect(() => {
    document.title = 'DSA Prep — Company-Wise LeetCode Questions';
  }, []);

  const performSearch = (term) => {
    const clean = term?.trim();
    if (!clean) return;

    const lower = clean.toLowerCase();
    const slugCandidate = lower.replace(/\s+/g, '-');

    // Check if query matches a company by slug or name
    const matchedCompany = allCompanies.find(
      c => c.slug?.toLowerCase() === slugCandidate ||
           c.slug?.toLowerCase() === lower ||
           c.name?.toLowerCase() === lower
    );

    if (matchedCompany) {
      navigate(`/company/${matchedCompany.slug}`);
      return;
    }

    // Check if query matches a known DSA topic
    const knownTopics = [
      'array', 'dynamic-programming', 'string', 'tree', 'graph',
      'hash-table', 'sorting', 'greedy', 'binary-search', 'two-pointers',
      'stack', 'matrix', 'sliding-window', 'backtracking', 'linked-list', 'bit-manipulation'
    ];
    if (knownTopics.includes(slugCandidate)) {
      navigate(`/topics/${slugCandidate}`);
      return;
    }

    // Default fallback to companies list search filter
    navigate(`/companies?q=${encodeURIComponent(clean)}`);
  };

  const handleSearch = (e) => {
    e.preventDefault();
    performSearch(searchQuery);
  };

  return (
    <div className="landing">
      <section className="hero">
        <div className="hero-split container">
          <div className="hero-copy">
            <div className="hero-announcement">THE INTERVIEW PRACTICE INDEX</div>
            <h1 className="hero-title">Less searching.<br /><span className="hero-highlight">More solving.</span></h1>
            <p className="hero-subtitle">Find the questions asked at your target company. Practice by topic, difficulty, and recency.</p>
            {/* Hero Search Box */}
            <motion.form className="hero-search" onSubmit={handleSearch} variants={fadeUp}>
              <Search size={20} className="hero-search-icon" />
              <input
                type="text"
                className="hero-search-input"
                aria-label="Search companies or DSA topics" placeholder="Company or topic"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <button type="submit" className="btn-hero-search">
                <span>Search</span>
              </button>
            </motion.form>

            {/* Popular Tag Quick Links */}
            <motion.div className="hero-popular-tags" variants={fadeUp}>
              <span className="popular-label">Popular:</span>
              {POPULAR_SEARCHES.map(tag => (
                <button
                  key={tag}
                  className="popular-tag-btn"
                  onClick={() => performSearch(tag)}
                >
                  {tag}
                </button>
              ))}
            </motion.div>

          </div>
          <aside className="company-index" aria-labelledby="company-index-title" aria-busy={companiesLoading}>
            <div className="company-index-heading">
              <h2 id="company-index-title">Browse companies</h2>
              <span>{formatCount(stats?.totalCompanies)} companies</span>
            </div>
            <div className="company-index-rows">
              {companiesLoading ? Array.from({ length: 4 }, (_, i) => (
                <div className="company-index-row" key={i} aria-hidden="true">
                  <Skeleton width={40} height={40} />
                  <Skeleton width="40%" height={24} />
                  <Skeleton width="25%" height={18} />
                </div>
              )) : indexCompanies.length ? indexCompanies.map(company => (
                <Link key={company.slug} to={`/company/${company.slug}`} className="company-index-row">
                  <CompanyLogo slug={company.slug} name={company.name} size={44} />
                  <span className="company-index-name">{company.name}</span>
                  <span className="company-index-count">{formatCount(company.questionCount ?? company._count?.questions)} questions</span>
                  <ArrowRight size={24} aria-hidden="true" />
                </Link>
              )) : (
                <p className="company-index-unavailable">Company previews are unavailable. <Link to="/companies">Browse the directory</Link>.</p>
              )}
            </div>
            <div className="company-index-actions">
              <Link to="/companies">Browse Companies <ArrowRight size={22} aria-hidden="true" /></Link>
              <Link to="/search">Browse Questions <ArrowRight size={22} aria-hidden="true" /></Link>
            </div>
          </aside>
        </div>
      </section>

      {/* ── 2. Live Platform Metrics Bar ───────────────────────────────────── */}
      <section className="stats-bar" >
        <div className="stats-bar-inner container">
          {loading ? (
            <>
              {[1, 2, 3, 4].map(i => (
                <div key={i} className="stat-card" aria-hidden="true">
                  <Skeleton width="55%" height={72} />
                  <Skeleton width="75%" height={18} />
                </div>
              ))}
            </>
          ) : (
            <>
              <StatCard

                value={stats?.totalCompanies}
                label="Target Companies"
                to="/companies"

              />
              <StatCard

                value={stats?.totalQuestions}
                label="Interview Questions"
                to="/companies"

              />
              <StatCard

                value={stats?.totalTopics}
                label="DSA Topics"
                to="/topics"

              />
              <StatCard
                value={4}
                label="Tier Categories"
                to="/companies"

              />
            </>
          )}
        </div>
      </section>

      {/* ── 4. Featured Companies Section ──────────────────────────────────── */}
      <section className="featured-section">
        <div className="container">
          <motion.div
            className="section-header"
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.3 }}
          >
            <span className="section-badge">01 / COMPANY DIRECTORY</span>
            <h2 className="section-title">Where are you interviewing?</h2>
            <p className="section-subtitle">Choose a company to see its interview questions.</p>
          </motion.div>

          <motion.div
            className="featured-grid"
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.1 }}
          >
            {loading
              ? Array.from({ length: 12 }).map((_, i) => (
                  <div key={i} className="card featured-card-skeleton">
                    <Skeleton width="60%" height={24} />
                    <Skeleton width="40%" height={14} style={{ marginTop: 8 }} />
                  </div>
                ))
              : featured.map(company => {
                  const { tier: compTier } = getClassification(company.slug);
                  const compTierInfo = TIER_INFO[compTier];

                  return (
                    <motion.div key={company.slug} variants={cardItem}>
                      <Link
                        to={`/company/${company.slug}`}
                        className="card featured-card"
                        style={{ '--card-tier-color': compTierInfo.color }}
                      >
                        <div className="featured-card-top">
                          <CompanyLogo slug={company.slug} name={company.name} size={42} />
                          <TierBadge tier={compTier} size="sm" />
                        </div>

                        <div className="featured-card-body">
                          <h3 className="featured-card-name">{company.name}</h3>
                          <span className="featured-card-count">
                            {formatCount(company.questionCount ?? company._count?.questions)} questions
                          </span>
                        </div>

                        {(company.topTopics || []).length > 0 && (
                          <div className="featured-card-topics">
                            {company.topTopics.slice(0, 3).map(topic => (
                              <span key={topic} className="chip">{topic}</span>
                            ))}
                          </div>
                        )}

                        <span className="featured-card-cta">
                          <span>Practice Questions</span>
                          <ArrowRight size={14} />
                        </span>
                      </Link>
                    </motion.div>
                  );
                })
            }
          </motion.div>

          <div className="featured-bottom-cta">
            <Link to="/companies" className="btn-outline-lg">
              <span>View all companies</span>
              <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      <section className="study-note container">
        <span className="section-badge">02 / STUDY BY TOPIC</span>
        <div><h2>Working on a specific pattern?</h2><p>Build your understanding with questions grouped by DSA topic.</p></div>
        <Link to="/topics">Explore topics <ArrowRight size={18} /></Link>
      </section>
    </div>
  );
}

function StatCard({ value, label, to }) {
  return (
    <Link to={to} className="stat-card">
      <span className="stat-card-value">{value == null ? '—' : value.toLocaleString()}</span>
      <span className="stat-card-label">{label}</span>
    </Link>
  );
}

function formatCount(value) {
  return value == null ? '—' : value.toLocaleString();
}
