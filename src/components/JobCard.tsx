
import React from 'react';
import { Bookmark, ExternalLink } from 'lucide-react';
import { Job } from '../lib/api';
import { getJobColor } from '../lib/colorUtils';
import { gtm } from '../lib/gtm';

interface JobCardProps {
  job: Job;
  index: number;
}

export default function JobCard({ job, index }: JobCardProps) {
  const logoColors = [
    'text-white',
    'text-white',
    'text-white',
    'text-white',
    'text-white',
    'text-white',
    'text-white',
    'text-white',
  ];

  // Generate company logo (first letter or emoji based on company)
  const getCompanyLogo = (companyName: string): string => {
    const companyLogos: Record<string, string> = {
      'amazon': 'A',
      'google': 'G',
      'twitter': '🐦',
      'apple': '🍎',
      'microsoft': 'M',
      'facebook': 'f',
      'netflix': 'N',
      'airbnb': '🏠',
      'dribbble': '●',
      'meta': 'M',
      'linkedin': 'in',
      'uber': 'U',
      'spotify': '♪',
      'stripe': 'S',
      'shopify': '🛍️',
      'pinterest': 'P',
    };

    const lowerName = companyName.toLowerCase();
    for (const [key, logo] of Object.entries(companyLogos)) {
      if (lowerName.includes(key)) return logo;
    }

    // Return first letter if no match
    return companyName.charAt(0).toUpperCase();
  };

  // Format date to "time ago" style
  const timeAgo = (dateString: string) => {
    try {
      const date = new Date(dateString);
      const now = new Date();
      const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);

      let interval = seconds / 31536000;
      if (interval > 1) return Math.floor(interval) + " years ago";

      interval = seconds / 2592000;
      if (interval > 1) return Math.floor(interval) + " months ago";

      interval = seconds / 86400;
      if (interval > 1) return Math.floor(interval) + " days ago";

      interval = seconds / 3600;
      if (interval > 1) return Math.floor(interval) + " hours ago";

      interval = seconds / 60;
      if (interval > 1) return Math.floor(interval) + " minutes ago";

      return Math.floor(seconds) + " seconds ago";
    } catch (e) {
      return dateString;
    }
  };

  const formattedDate = timeAgo(job.createdAt);

  // Generate tags based on job data
  const generateTags = (): string[] => {
    const tags: string[] = [];

    // Add category as tag if it's not generic
    if (job.category && job.category !== 'General' && job.category !== 'Others') {
      tags.push(`${job.category} Jobs`);
    }

    // Experience level
    if (job.experienceLevel && job.experienceLevel !== 'Not specified') {
      tags.push(job.experienceLevel);
    } else {
      // Fallback inference if experience is missing but title hints at it
      const lowerTitle = job.title.toLowerCase();
      if (lowerTitle.includes('senior')) tags.push('Senior level');
      else if (lowerTitle.includes('junior')) tags.push('Junior level');
      else if (lowerTitle.includes('intern')) tags.push('Internship');
      else tags.push('Entry level');
    }

    // Work schedule (Full time, Part time, etc.)
    if (job.workSchedule && job.workSchedule.length > 0) {
      tags.push(...job.workSchedule);
    }

    // Employment type (Remote, Hybrid, In office)
    if (job.employmentType && job.employmentType.length > 0) {
      tags.push(...job.employmentType);
    }

    // Remove duplicates and limit
    return [...new Set(tags)].slice(0, 4);
  };

  // Handle apply button click
  const handleApply = (e: React.MouseEvent) => {
    e.stopPropagation();

    if (!job.applyUrl || job.applyUrl.trim() === '') {
      return;
    }

    // Track the apply event
    gtm.trackJobApply(job.id, job.title, job.company.name);

    // Open external apply URL
    window.open(job.applyUrl, '_blank', 'noopener,noreferrer');
  };

  // Handle card click (for viewing details if needed elsewhere)
  const handleCardClick = (e: React.MouseEvent) => {
    e.preventDefault();
  };

  const getSalaryDisplay = () => {
    if (job.salaryMin && job.salaryMin > 0) {
      if (job.salaryMax && job.salaryMax > job.salaryMin) {
        return `$${job.salaryMin.toLocaleString()} - $${job.salaryMax.toLocaleString()}`;
      }
      return `$${job.salaryMin.toLocaleString()}`;
    }
    return null;
  };

  // Get the data for display
  const backgroundColor = getJobColor(job.title, job.category);
  const logoColor = logoColors[index % logoColors.length];
  const logo = getCompanyLogo(job.company.name);

  const salaryDisplay = getSalaryDisplay();
  const tags = generateTags();
  const isBookmarked = Math.random() > 0.8; // Random bookmarks
  const hasApplyUrl = job.applyUrl && job.applyUrl.trim() !== '';

  return (
    <div
      className="rounded-3xl p-4 relative border border-gray-300 h-full hover:shadow-lg transition-shadow duration-200"
      style={{ backgroundColor }}
      onClick={handleCardClick}
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-3">
        <div className="bg-white px-2 py-1 rounded-lg text-xs text-gray-700">
          {formattedDate}
        </div>
        <button
          className="text-gray-700 hover:text-gray-900 z-10"
          onClick={(e) => {
            e.stopPropagation();
            console.log('Toggle bookmark for job:', job.id);
          }}
        >
          
        </button>
      </div>

      {/* Company and Title */}
      <div className="mb-3">
        <div className="text-xs text-gray-700 mb-1">{job.company.name}</div>
        <h3 className="text-sm text-gray-900 mb-3 line-clamp-3 h-10">{job.title}</h3>

        {/* Company Logo */}
        <div className="absolute right-2 top-3">
          <div className="w-10 h-10 bg-black rounded-full flex items-center justify-center">
            <span className={`text-xl ${logoColor}`}>
              {logo}
            </span>
          </div>
        </div>
      </div>

      {/* Tags */}
      <div className="flex flex-wrap gap-1.5 mb-4 min-h-[20px]">
        {tags.map((tag, tagIndex) => (
          <span
            key={tagIndex}
            className="bg-white bg-opacity-60 px-2 py-0.5 rounded-full text-xs text-gray-700"
          >
            {tag}
          </span>
        ))}
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between pt-2 border-t border-gray-300 border-opacity-30">
        <div className="min-w-0 flex-1 pr-2">
          {salaryDisplay && (
            <div className="text-gray-900 text-base mb-0.5">{salaryDisplay}</div>
          )}
          <div className="text-gray-600 text-xs line-clamp-2">{job.location || 'Remote'}</div>
        </div>
        <div className="flex-shrink-0">
          <button
            onClick={handleApply}
            disabled={!hasApplyUrl}
            className={`
        flex items-center justify-center gap-1 px-2 py-1.5 rounded-full text-sm transition-colors whitespace-nowrap
        ${hasApplyUrl
                ? 'bg-black hover:bg-black text-white'
                : 'bg-gray-400 text-gray-200 cursor-not-allowed'
              }
      `}
          >
            {hasApplyUrl ? 'Apply Now' : 'No Apply Link'}
            {hasApplyUrl && <ExternalLink className="h-2 w-2 flex-shrink-0" />}
          </button>
        </div>
      </div>
    </div>
  );
}
