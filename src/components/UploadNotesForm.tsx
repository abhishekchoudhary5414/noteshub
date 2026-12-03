'use client';

import { useState, useEffect } from 'react';
import axios from 'axios';
import styles from './UploadNotesForm.module.css';
import {
  CheckCircle,
  HourglassEmpty,
  Rocket,
  Description as DescriptionIcon,
} from '@mui/icons-material';

interface UploadNotesFormProps {
  onSuccess?: () => void;
}

export default function UploadNotesForm({ onSuccess }: UploadNotesFormProps) {
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [formData, setFormData] = useState({
    university: '',
    course: '',
    branch: '',
    semester: '',
    subject: '',
    chapter_no: '',
    title: '',
    description: '',
    original_price: '',
    discounted_price: '',
    author: '',
  });
  const [file, setFile] = useState<File | null>(null);

  // Dropdown options for previously entered values
  const [dropdownOptions, setDropdownOptions] = useState({
    universities: [] as string[],
    courses: [] as string[],
    branches: [] as string[],
    semesters: [] as string[],
    subjects: [] as string[],
    chapters: [] as string[],
  });

  // Load academic config options from the database on mount
  useEffect(() => {
    let active = true;
    fetch('/api/admin/config')
      .then((res) => res.json())
      .then((json) => {
        if (!active) return;
        const grouped = json?.grouped || {};
        setDropdownOptions({
          universities: grouped.university || [],
          courses: grouped.course || [],
          branches: grouped.branch || [],
          semesters: grouped.semester || [],
          subjects: grouped.subject || [],
          chapters: grouped.chapter || [],
        });
      })
      .catch((error) => console.error('Error loading dropdown config:', error));
    return () => { active = false; };
  }, []);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setFile(e.target.files[0]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSuccess(false);

    if (
      !formData.university ||
      !formData.course ||
      !formData.branch ||
      !formData.semester ||
      !formData.subject ||
      !formData.chapter_no ||
      !formData.title ||
      !formData.description ||
      !formData.original_price ||
      !formData.discounted_price ||
      !formData.author ||
      !file
    ) {
      alert('Please fill in all fields');
      return;
    }

    setLoading(true);

    try {
      let uploadFormData = new FormData();
      uploadFormData.append('university', formData.university);
      uploadFormData.append('course', formData.course);
      uploadFormData.append('branch', formData.branch);
      uploadFormData.append('semester', formData.semester);
      uploadFormData.append('subject', formData.subject);
      uploadFormData.append('chapter_no', formData.chapter_no);
      uploadFormData.append('title', formData.title);
      uploadFormData.append('description', formData.description);
      uploadFormData.append('original_price', formData.original_price);
      uploadFormData.append('discounted_price', formData.discounted_price);
      uploadFormData.append('author', formData.author);

      try {
        const presignResponse = await axios.post('/api/upload-notes/presign', {
          fileName: file.name,
          contentType: file.type || 'application/pdf',
        }, {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('adminEmail')}`,
          },
        });

        const { uploadUrl, storagePath, publicUrl, fallback } = presignResponse.data || {};

        if (!fallback && uploadUrl) {
          await axios.put(uploadUrl, file, {
            headers: {
              'Content-Type': file.type || 'application/pdf',
            },
            maxBodyLength: Infinity,
            maxContentLength: Infinity,
          });

          uploadFormData.append('storage_path', storagePath);
          uploadFormData.append('download_url', publicUrl);
        } else {
          uploadFormData.append('file', file);
        }
      } catch (presignError) {
        console.warn('Presign upload not available, falling back to direct upload:', presignError);
        uploadFormData.append('file', file);
      }

      const response = await axios.post('/api/upload-notes', uploadFormData, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('adminEmail')}`,
        },
        maxBodyLength: Infinity,
        maxContentLength: Infinity,
      });

      setSuccess(true);
      setFormData({
        university: '',
        course: '',
        branch: '',
        semester: '',
        subject: '',
        chapter_no: '',
        title: '',
        description: '',
        original_price: '',
        discounted_price: '',
        author: '',
      });
      setFile(null);
      
      setTimeout(() => {
        setSuccess(false);
        onSuccess?.();
      }, 3000);
    } catch (error) {
      console.error('Upload error:', error);
      const errorMessage = error instanceof Error 
        ? error.message 
        : error instanceof Object && 'response' in error && 'data' in (error as any).response
        ? (error as any).response.data?.error || 'Failed to upload notes'
        : 'Failed to upload notes';
      alert(`Upload failed: ${errorMessage}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className={styles.formCard}>
      <h2 className={styles.formTitle}>
        <Rocket sx={{ fontSize: '1.5rem', marginRight: '0.5rem', verticalAlign: 'middle' }} style={{ display: 'inline' }} />
        Upload Your Notes
      </h2>

      {success && (
        <div className={styles.successMessage}>
          <CheckCircle sx={{ fontSize: '1rem', marginRight: '0.5rem', verticalAlign: 'middle' }} style={{ display: 'inline' }} />
          Notes uploaded successfully!
        </div>
      )}

      <div className={styles.formGrid}>
        {/* University */}
        <div>
          <label className={styles.label}>
            University Name *
          </label>
          <select className={styles.select} name="university" value={formData.university} onChange={handleChange} required>
            <option value="">Select University</option>
            {dropdownOptions.universities.map((uni) => <option key={uni} value={uni}>{uni}</option>)}
          </select>
        </div>

        {/* Course */}
        <div>
          <label className={styles.label}>
            Course *
          </label>
          <select className={styles.select} name="course" value={formData.course} onChange={handleChange} required>
            <option value="">Select Course</option>
            {dropdownOptions.courses.map((course) => <option key={course} value={course}>{course}</option>)}
          </select>
        </div>

        {/* Branch */}
        <div>
          <label className={styles.label}>
            Branch *
          </label>
          <select className={styles.select} name="branch" value={formData.branch} onChange={handleChange} required>
            <option value="">Select Branch</option>
            {dropdownOptions.branches.map((branch) => <option key={branch} value={branch}>{branch}</option>)}
          </select>
        </div>

        {/* Semester */}
        <div>
          <label className={styles.label}>
            Semester *
          </label>
          <select className={styles.select} name="semester" value={formData.semester} onChange={handleChange} required>
            <option value="">Select Semester</option>
            {dropdownOptions.semesters.map((sem) => <option key={sem} value={sem}>{sem}</option>)}
          </select>
        </div>

        {/* Subject */}
        <div>
          <label className={styles.label}>
            Subject *
          </label>
          <select className={styles.select} name="subject" value={formData.subject} onChange={handleChange} required>
            <option value="">Select Subject</option>
            {dropdownOptions.subjects.map((subject) => <option key={subject} value={subject}>{subject}</option>)}
          </select>
        </div>

        {/* Chapter No */}
        <div>
          <label className={styles.label}>
            Chapter Number *
          </label>
          <select className={styles.select} name="chapter_no" value={formData.chapter_no} onChange={handleChange} required>
            <option value="">Select Chapter</option>
            {dropdownOptions.chapters.map((chapter) => <option key={chapter} value={chapter}>{chapter}</option>)}
          </select>
        </div>

        {/* Title */}
        <div className={styles.fullWidth}>
          <label className={styles.label}>
            Notes Title *
          </label>
          <input
            className={styles.input}
            type="text"
            name="title"
            placeholder="e.g., Motion and Laws of Motion"
            value={formData.title}
            onChange={handleChange}
            required
          />
        </div>

        {/* Description */}
        <div className={styles.fullWidth}>
          <label className={styles.label}>
            Description *
          </label>
          <textarea
            className={styles.textarea}
            name="description"
            placeholder="Describe what topics are covered in these notes..."
            value={formData.description}
            onChange={handleChange}
            rows={4}
            required
          />
        </div>

        {/* Original Price */}
        <div>
          <label className={styles.label}>
            Original Price (₹) *
          </label>
          <input
            className={styles.input}
            type="number"
            name="original_price"
            placeholder="199"
            value={formData.original_price}
            onChange={handleChange}
            required
            min="1"
          />
        </div>

        {/* Discounted Price */}
        <div>
          <label className={styles.label}>
            Discounted Price (₹) *
          </label>
          <input
            className={styles.input}
            type="number"
            name="discounted_price"
            placeholder="99"
            value={formData.discounted_price}
            onChange={handleChange}
            required
            min="1"
            max={parseFloat(formData.original_price) || undefined}
          />
        </div>

        {/* Author */}
        <div className={styles.fullWidth}>
          <label className={styles.label}>
            Author Name *
          </label>
          <input
            className={styles.input}
            type="text"
            name="author"
            placeholder="Your Name"
            value={formData.author}
            onChange={handleChange}
            required
          />
        </div>

        {/* File Upload */}
        <div className={styles.fullWidth}>
          <label className={styles.label}>
            PDF File *
          </label>
          <div 
            className={`${styles.fileUploadContainer} ${file ? styles.hasFile : ''}`}
          >
            <input
              type="file"
              accept=".pdf"
              onChange={handleFileChange}
              className={styles.fileInputHidden}
              id="file-input"
              required
            />
            <label htmlFor="file-input" className={styles.fileUploadLabel}>
              <div className={styles.fileUploadIcon}>
                <DescriptionIcon sx={{ fontSize: '2rem', color: 'var(--primary)' }} />
              </div>
              <p className={styles.fileUploadText}>
                {file ? file.name : 'Click to upload PDF'}
              </p>
              <p className={styles.fileUploadSubtext}>
                {file ? (
                  <>
                    <CheckCircle sx={{ fontSize: '1rem', marginRight: '0.25rem', verticalAlign: 'middle' }} style={{ display: 'inline' }} />
                    Ready to upload
                  </>
                ) : (
                  'or drag and drop'
                )}
              </p>
            </label>
          </div>
        </div>
      </div>

      <button
        type="submit"
        disabled={loading}
        className={styles.submitButton}
      >
        {loading ? (
          <>
            <HourglassEmpty sx={{ fontSize: '1rem', marginRight: '0.5rem', verticalAlign: 'middle' }} style={{ display: 'inline' }} />
            Uploading...
          </>
        ) : (
          <>
            <Rocket sx={{ fontSize: '1rem', marginRight: '0.5rem', verticalAlign: 'middle' }} style={{ display: 'inline' }} />
            Upload Notes
          </>
        )}
      </button>

      <p className={styles.footerText}>
        Maximum file size: 50MB | Supported format: PDF only
      </p>
    </form>
  );
}





