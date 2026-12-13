import React, { useState, useMemo, useEffect, useRef } from 'react';
import {
  Search,
  Compass,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Layers
} from 'lucide-react';
import { useCourses } from '../context/CourseContext';
import { useDebounce } from '../hooks/useDebounce';
import CourseCard from '../components/courses/CourseCard';
import EmptyState from '../components/common/EmptyState';
import './CoursesPage.css';

const PAGE_SIZE = 3;

export default function CoursesPage() {
  const { courses } = useCourses();
  const [searchQuery, setSearchQuery] = useState('');
  const debouncedSearch = useDebounce(searchQuery, 280);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [sortBy, setSortBy] = useState('recommended'); // 'recommended' | 'rating' | 'price-asc' | 'price-desc' | 'title'
  const [browseMode, setBrowseMode] = useState('pagination'); // 'pagination' | 'infinite'
  const [currentPage, setCurrentPage] = useState(1);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const loadMoreRef = useRef(null);

  const categories = useMemo(() => {
    const base = ['All', 'Programming', 'Web Development', 'Database', 'Data Science'];
    const dynamic = courses
      .map((c) => c.category)
      .filter((cat) => cat && !base.includes(cat));
    return [...base, ...Array.from(new Set(dynamic))];
  }, [courses]);

  const filteredAndSortedCourses = useMemo(() => {
    const q = debouncedSearch.trim().toLowerCase();
    const filtered = courses.filter((c) => {
      const instructorName =
        typeof c.instructor === 'object' ? c.instructor?.name || '' : c.instructor || '';
      const matchesSearch =
        !q ||
        (c.title || '').toLowerCase().includes(q) ||
        (c.description || '').toLowerCase().includes(q) ||
        instructorName.toLowerCase().includes(q);
      const matchesCat = selectedCategory === 'All' || c.category === selectedCategory;
      return matchesSearch && matchesCat;
    });

    const sorted = [...filtered];
    switch (sortBy) {
      case 'rating':
        sorted.sort((a, b) => Number(b.rating || 0) - Number(a.rating || 0));
        break;
      case 'price-asc':
        sorted.sort((a, b) => Number(a.price || 0) - Number(b.price || 0));
        break;
      case 'price-desc':
        sorted.sort((a, b) => Number(b.price || 0) - Number(a.price || 0));
        break;
      case 'title':
        sorted.sort((a, b) => (a.title || '').localeCompare(b.title || ''));
        break;
      default:
        break;
    }
    return sorted;
  }, [courses, debouncedSearch, selectedCategory, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filteredAndSortedCourses.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);

  const displayedCourses = useMemo(() => {
    if (browseMode === 'infinite') {
      return filteredAndSortedCourses.slice(0, visibleCount);
    }
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredAndSortedCourses.slice(start, start + PAGE_SIZE);
  }, [filteredAndSortedCourses, browseMode, visibleCount, safePage]);

  // IntersectionObserver for Infinite Scroll mode
  useEffect(() => {
    if (browseMode !== 'infinite') return;
    const target = loadMoreRef.current;
    if (!target || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          setVisibleCount((prev) =>
            Math.min(prev + PAGE_SIZE, filteredAndSortedCourses.length)
          );
        }
      },
      { threshold: 0.2 }
    );

    observer.observe(target);
    return () => observer.disconnect();
  }, [browseMode, filteredAndSortedCourses.length]);

  const handleSearchChange = (val) => {
    setSearchQuery(val);
    setCurrentPage(1);
    setVisibleCount(PAGE_SIZE);
  };

  const handleCategoryChange = (cat) => {
    setSelectedCategory(cat);
    setCurrentPage(1);
    setVisibleCount(PAGE_SIZE);
  };

  return (
    <div className="courses-page-container">
      {/* Header Banner */}
      <div className="glass-panel page-banner">
        <div className="page-banner-glow" />

        <div className="page-tag">
          <Compass size={18} color="var(--cyan-accent)" />
          <span>Course Marketplace & Catalog</span>
        </div>

        <h1 className="page-title">Explore All Courses</h1>

        <p className="page-subtitle">
          Discover structured educational paths featuring debounced search, category filters, multi-criteria sorting, and pagination or infinite scroll.
        </p>

        {/* Search, Sort & Mode Controls */}
        <div className="courses-controls-bar" style={{ gap: '14px' }}>
          <div className="search-bar-pill">
            <Search size={18} color="var(--text-muted)" />
            <input
              type="text"
              placeholder="Search by title, instructor, or topic (debounced)..."
              value={searchQuery}
              onChange={(e) => handleSearchChange(e.target.value)}
              aria-label="Search courses"
            />
          </div>

          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center' }}>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
              <ArrowUpDown size={15} color="var(--cyan-accent)" />
              <select
                aria-label="Sort courses"
                value={sortBy}
                onChange={(e) => {
                  setSortBy(e.target.value);
                  setCurrentPage(1);
                }}
                style={{
                  padding: '8px 12px',
                  borderRadius: '10px',
                  background: 'var(--bg-secondary)',
                  border: '1px solid var(--card-border)',
                  color: 'var(--text-primary)',
                  fontSize: '0.84rem'
                }}
              >
                <option value="recommended">Sort: Recommended</option>
                <option value="rating">Sort: Highest Rated</option>
                <option value="price-asc">Sort: Price Low → High</option>
                <option value="price-desc">Sort: Price High → Low</option>
                <option value="title">Sort: Title (A–Z)</option>
              </select>
            </div>

            <button
              type="button"
              onClick={() => {
                setBrowseMode((m) => (m === 'pagination' ? 'infinite' : 'pagination'));
                setCurrentPage(1);
                setVisibleCount(PAGE_SIZE);
              }}
              className="glass-btn"
              style={{ padding: '8px 14px', fontSize: '0.82rem' }}
            >
              <Layers size={14} color="var(--electric-violet)" />
              <span>Mode: {browseMode === 'pagination' ? 'Paginated' : 'Infinite Scroll'}</span>
            </button>
          </div>
        </div>

        {/* Filter Pills */}
        <div className="courses-filters-wrap" style={{ marginTop: '14px' }}>
          {categories.map((cat) => {
            const isSelected = selectedCategory === cat;
            return (
              <button
                key={cat}
                onClick={() => handleCategoryChange(cat)}
                className={`filter-pill-btn ${isSelected ? 'active' : ''}`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* Courses Grid */}
      {filteredAndSortedCourses.length === 0 ? (
        <EmptyState
          title="No courses match your filter"
          description={`We couldn't find any courses matching "${searchQuery}". Try selecting another category or resetting the search.`}
          actionText="Clear Filters"
          onAction={() => {
            setSearchQuery('');
            setSelectedCategory('All');
            setSortBy('recommended');
            setCurrentPage(1);
          }}
        />
      ) : (
        <>
          <div className="courses-grid">
            {displayedCourses.map((course) => (
              <CourseCard key={course.id} course={course} />
            ))}
          </div>

          {browseMode === 'pagination' && totalPages > 1 && (
            <div
              className="glass-panel"
              style={{
                padding: '14px 20px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: '12px'
              }}
            >
              <span style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                Page <strong>{safePage}</strong> of <strong>{totalPages}</strong> ({filteredAndSortedCourses.length} courses)
              </span>

              <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                <button
                  type="button"
                  disabled={safePage <= 1}
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  className="glass-btn"
                  style={{ padding: '7px 12px', fontSize: '0.82rem', opacity: safePage <= 1 ? 0.45 : 1 }}
                >
                  <ChevronLeft size={15} />
                  <span>Prev</span>
                </button>

                {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((pageNum) => (
                  <button
                    key={pageNum}
                    type="button"
                    onClick={() => setCurrentPage(pageNum)}
                    className={pageNum === safePage ? 'gradient-border-btn' : 'glass-btn'}
                    style={{ padding: '7px 12px', fontSize: '0.82rem', minWidth: '36px', justifyContent: 'center' }}
                  >
                    {pageNum}
                  </button>
                ))}

                <button
                  type="button"
                  disabled={safePage >= totalPages}
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  className="glass-btn"
                  style={{ padding: '7px 12px', fontSize: '0.82rem', opacity: safePage >= totalPages ? 0.45 : 1 }}
                >
                  <span>Next</span>
                  <ChevronRight size={15} />
                </button>
              </div>
            </div>
          )}

          {browseMode === 'infinite' && visibleCount < filteredAndSortedCourses.length && (
            <div ref={loadMoreRef} style={{ textAlign: 'center', padding: '14px' }}>
              <button
                type="button"
                onClick={() =>
                  setVisibleCount((prev) => Math.min(prev + PAGE_SIZE, filteredAndSortedCourses.length))
                }
                className="glass-btn"
              >
                <span>Load More Courses ({filteredAndSortedCourses.length - visibleCount} remaining)</span>
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
