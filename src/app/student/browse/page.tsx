'use client';

import { NotesList } from '@/components/NotesCard';
import { HeaderSection } from '@/components/landing/HeaderSection';
import { FooterSection } from '@/components/landing/FooterSection';
import Link from 'next/link';
import { useState, useEffect } from 'react';
import axios from 'axios';
import styles from './browse.module.css';
import { BreadcrumbSchema } from '@/components/SchemaOrg';
import { BreadcrumbBar } from '@/components/BreadcrumbBar';
import { SITE_URL, getCanonical } from '@/config/site';
import { ArrowBack, Search, FilterList } from '@mui/icons-material';
import { Notes } from '@/types';

export default function BrowseNotesPage() {
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const q = new URLSearchParams(window.location.search).get('search');
      if (q) setSearchQuery(q);
    }
  }, []);
  const [filterUniversity, setFilterUniversity] = useState('');
  const [filterCourse, setFilterCourse] = useState('');
  const [filterBranch, setFilterBranch] = useState('');
  const [filterSemester, setFilterSemester] = useState('');
  const [filterSubject, setFilterSubject] = useState('');
  const [showFilters, setShowFilters] = useState(false);

  // Dropdown options state
  const [universities, setUniversities] = useState<string[]>([]);
  const [courses, setCourses] = useState<string[]>([]);
  const [branches, setBranches] = useState<string[]>([]);
  const [semesters, setSemesters] = useState<string[]>([]);
  const [subjects, setSubjects] = useState<string[]>([]);
  const [loadingOptions, setLoadingOptions] = useState(true);

  // Fetch unique values for dropdowns
  useEffect(() => {
    const fetchFilterOptions = async () => {
      try {
        const response = await axios.get('/api/notes');
        const notes: Notes[] = response.data.data || [];

        // Helper function to extract and deduplicate values
        const getUniqueValues = (values: (string | null | undefined)[]) => {
          return Array.from(
            new Set(
              values
                .filter((v): v is string => Boolean(v))
                .map(v => v.trim())
                .filter(v => v.length > 0)
            )
          ).sort();
        };

        // Extract unique values
        const uniqueUniversities = getUniqueValues(notes.map(n => n.university));
        const uniqueCourses = getUniqueValues(notes.map(n => n.course));
        const uniqueBranches = getUniqueValues(notes.map(n => n.branch));
        const uniqueSemesters = getUniqueValues(notes.map(n => n.semester));
        const uniqueSubjects = getUniqueValues(notes.map(n => n.subject));

        setUniversities(uniqueUniversities);
        setCourses(uniqueCourses);
        setBranches(uniqueBranches);
        setSemesters(uniqueSemesters);
        setSubjects(uniqueSubjects);
      } catch (error) {
        console.error('Error fetching filter options:', error);
      } finally {
        setLoadingOptions(false);
      }
    };

    fetchFilterOptions();
  }, []);

  const handleReset = () => {
    setSearchQuery('');
    setFilterUniversity('');
    setFilterCourse('');
    setFilterBranch('');
    setFilterSemester('');
    setFilterSubject('');
  };

  return (
    <>
      <HeaderSection />
      <main className={styles.main}>
        <BreadcrumbSchema items={[{ name: 'Home', url: SITE_URL }, { name: 'Browse', url: getCanonical('/student/browse') }]} />
        {/* Header */}
        <header className={styles.header}>
        <div className={styles.headerContainer}>
          <BreadcrumbBar
            items={[
              { label: 'Home', href: '/' },
              { label: 'Browse Notes' },
            ]}
            backHref="/"
          />
          <div className={styles.headerCard}>
            <div className={styles.headerContent}>
              <h1 className={styles.title}>Browse Premium Notes</h1>
              <p className={styles.subtitle}>
                Explore high-quality study resources available for purchase, designed to support confident revision and faster exam prep.
              </p>
            </div>
            <div className={styles.headerStat}>
              <span className={styles.statLabel}>Available now</span>
              <span className={styles.statValue}>Fresh resources</span>
            </div>
          </div>
        </div>
      </header>

      {/* Search and Filters Section */}
      <section className={styles.filterSection}>
        <div className={styles.filterContainer}>
          <div className={styles.searchBarWrap}>
            <div className={styles.searchBar}>
              <Search sx={{ fontSize: '1.25rem', color: 'var(--text-light)' }} />
              <input
                type="text"
                placeholder="Search by title, subject, or author..."
                className={styles.searchInput}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            <button
              className={styles.filterToggleBtn}
              onClick={() => setShowFilters(!showFilters)}
            >
              <FilterList sx={{ fontSize: '1rem', marginRight: '0.5rem' }} />
              {showFilters ? 'Hide Filters' : 'Advanced Filters'}
            </button>
          </div>
        </div>

        <div className={styles.filterSummary}>
          <span>{searchQuery ? `Searching “${searchQuery}”` : 'Browse all premium notes'}</span>
          {(filterUniversity || filterCourse || filterBranch || filterSemester || filterSubject) && (
            <button className={styles.filterChip} onClick={handleReset}>Clear active filters</button>
          )}
        </div>

        {/* Filter Options */}
        {showFilters && (
          <>
            <div
              className={styles.filterBackdrop}
              onClick={() => setShowFilters(false)}
              aria-hidden="true"
            />
            <div className={styles.filterOptions}>
              <div className={styles.mobileDrawerHeader}>
                <span className={styles.mobileDrawerTitle}>Filter Notes</span>
                <button
                  type="button"
                  className={styles.mobileDrawerClose}
                  onClick={() => setShowFilters(false)}
                  aria-label="Close filters"
                >
                  ✕
                </button>
              </div>
            <div className={styles.filterGroup}>
              <label className={styles.filterLabel}>University</label>
              <select
                className={styles.filterSelect}
                value={filterUniversity}
                onChange={(e) => setFilterUniversity(e.target.value)}
                disabled={loadingOptions}
              >
                <option value="">All Universities</option>
                {universities.map((uni) => (
                  <option key={uni} value={uni}>
                    {uni}
                  </option>
                ))}
              </select>
            </div>

            <div className={styles.filterGroup}>
              <label className={styles.filterLabel}>Course</label>
              <select
                className={styles.filterSelect}
                value={filterCourse}
                onChange={(e) => setFilterCourse(e.target.value)}
                disabled={loadingOptions}
              >
                <option value="">All Courses</option>
                {courses.map((course) => (
                  <option key={course} value={course}>
                    {course}
                  </option>
                ))}
              </select>
            </div>

            <div className={styles.filterGroup}>
              <label className={styles.filterLabel}>Branch</label>
              <select
                className={styles.filterSelect}
                value={filterBranch}
                onChange={(e) => setFilterBranch(e.target.value)}
                disabled={loadingOptions}
              >
                <option value="">All Branches</option>
                {branches.map((branch) => (
                  <option key={branch} value={branch}>
                    {branch}
                  </option>
                ))}
              </select>
            </div>

            <div className={styles.filterGroup}>
              <label className={styles.filterLabel}>Semester</label>
              <select
                className={styles.filterSelect}
                value={filterSemester}
                onChange={(e) => setFilterSemester(e.target.value)}
                disabled={loadingOptions}
              >
                <option value="">All Semesters</option>
                {semesters.map((semester) => (
                  <option key={semester} value={semester}>
                    {semester}
                  </option>
                ))}
              </select>
            </div>

            <div className={styles.filterGroup}>
              <label className={styles.filterLabel}>Subject</label>
              <select
                className={styles.filterSelect}
                value={filterSubject}
                onChange={(e) => setFilterSubject(e.target.value)}
                disabled={loadingOptions}
              >
                <option value="">All Subjects</option>
                {subjects.map((subject) => (
                  <option key={subject} value={subject}>
                    {subject}
                  </option>
                ))}
              </select>
            </div>

            <button className={styles.resetBtn} onClick={handleReset}>
              Reset Filters
            </button>
            </div>
          </>
        )}

        <button
          type="button"
          className={styles.mobileFilterFab}
          onClick={() => setShowFilters(true)}
        >
          <FilterList sx={{ fontSize: '1.1rem' }} />
          Filters
        </button>
      </section>

      {/* Content */}
      <div className={styles.content}>
        <div className={styles.contentContainer}>
          <NotesList 
            searchQuery={searchQuery}
            filterUniversity={filterUniversity}
            filterCourse={filterCourse}
            filterBranch={filterBranch}
            filterSemester={filterSemester}
            filterSubject={filterSubject}
          />
        </div>
      </div>
      </main>
      <FooterSection />
    </>
  );
}
