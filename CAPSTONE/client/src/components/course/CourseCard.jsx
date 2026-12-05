import React from 'react';
import { Link } from 'react-router-dom';
import { Star, Clock, BookOpen, User } from 'lucide-react';
import Badge from '../common/Badge';

const CourseCard = ({ course }) => {
  const formatDuration = (minutes) => {
    if (!minutes) return 'Self-paced';
    const hrs = Math.floor(minutes / 60);
    const mins = minutes % 60;
    if (hrs === 0) return `${mins}m`;
    if (mins === 0) return `${hrs}h`;
    return `${hrs}h ${mins}m`;
  };

  const getLevelVariant = (level) => {
    switch (level) {
      case 'Beginner':
        return 'success';
      case 'Intermediate':
        return 'warning';
      case 'Advanced':
        return 'danger';
      default:
        return 'default';
    }
  };

  return (
    <div className="group flex flex-col bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 overflow-hidden">
      {/* Thumbnail */}
      <Link to={`/courses/${course._id}`} className="relative aspect-video w-full overflow-hidden bg-slate-100 dark:bg-slate-800">
        <img
          src={
            course.thumbnail ||
            'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800&auto=format&fit=crop&q=80'
          }
          alt={course.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          loading="lazy"
        />
        <div className="absolute top-3 left-3 flex gap-2">
          {course.category && (
            <span className="px-2.5 py-1 text-xs font-semibold rounded-lg bg-white/90 dark:bg-slate-900/90 text-slate-800 dark:text-slate-200 backdrop-blur-md shadow-sm">
              {course.category.name}
            </span>
          )}
        </div>
        <div className="absolute top-3 right-3">
          <Badge variant={getLevelVariant(course.level)} size="xs">
            {course.level}
          </Badge>
        </div>
      </Link>

      {/* Content */}
      <div className="flex flex-col flex-1 p-5">
        <div className="flex items-center gap-2 mb-2">
          <img
            src={
              course.instructor?.avatar ||
              `https://ui-avatars.com/api/?name=${encodeURIComponent(
                course.instructor?.name || 'Instructor'
              )}&background=6366f1&color=fff`
            }
            alt={course.instructor?.name}
            className="w-6 h-6 rounded-full object-cover ring-1 ring-slate-200 dark:ring-slate-700"
          />
          <span className="text-xs font-medium text-slate-600 dark:text-slate-400 truncate">
            {course.instructor?.name || 'EduFlow Faculty'}
          </span>
        </div>

        <Link to={`/courses/${course._id}`} className="block mb-2 flex-1">
          <h3 className="text-base font-bold text-slate-900 dark:text-white line-clamp-2 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
            {course.title}
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 mt-1">
            {course.subtitle || course.description}
          </p>
        </Link>

        {/* Rating and Reviews */}
        <div className="flex items-center gap-1.5 my-3 text-xs">
          <div className="flex items-center text-amber-500 font-bold">
            <Star className="w-4 h-4 fill-amber-400 text-amber-400 mr-1" />
            <span>{course.averageRating ? course.averageRating.toFixed(1) : '5.0'}</span>
          </div>
          <span className="text-slate-400">
            ({course.totalReviews || 0} reviews)
          </span>
          <span className="text-slate-300 dark:text-slate-700">•</span>
          <span className="text-slate-500 dark:text-slate-400">
            {course.totalEnrollments || 0} students
          </span>
        </div>

        {/* Footer Meta */}
        <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1">
              <BookOpen className="w-3.5 h-3.5 text-indigo-500" />
              {course.totalLessons || 0} lessons
            </span>
            <span className="flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-indigo-500" />
              {formatDuration(course.totalDuration)}
            </span>
          </div>

          <div className="text-base font-bold text-indigo-600 dark:text-indigo-400">
            {course.price > 0 ? `$${course.price.toFixed(2)}` : 'Free'}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CourseCard;
