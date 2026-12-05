import React, { useState } from 'react';
import { ChevronDown, PlayCircle, Lock, FileText, CheckCircle2 } from 'lucide-react';

const CurriculumAccordion = ({ modules = [], completedLessonIds = [], onSelectLesson, currentLessonId }) => {
  const [openModules, setOpenModules] = useState(() => {
    // Open the first module by default
    return { 0: true };
  });

  const toggleModule = (index) => {
    setOpenModules((prev) => ({
      ...prev,
      [index]: !prev[index],
    }));
  };

  const formatMinutes = (minutes) => {
    if (!minutes) return '10m';
    const hrs = Math.floor(minutes / 60);
    const mins = minutes % 60;
    if (hrs === 0) return `${mins}m`;
    return `${hrs}h ${mins}m`;
  };

  return (
    <div className="space-y-3">
      {modules.map((mod, modIdx) => {
        const isOpen = !!openModules[modIdx];
        const lessons = mod.lessons || [];

        return (
          <div
            key={mod._id || modIdx}
            className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden transition-all"
          >
            {/* Module Header */}
            <button
              onClick={() => toggleModule(modIdx)}
              className="w-full flex items-center justify-between p-4 sm:px-5 bg-slate-50/70 dark:bg-slate-800/40 hover:bg-slate-100/70 dark:hover:bg-slate-800/70 text-left transition-colors"
            >
              <div className="flex items-center gap-3">
                <span className="flex items-center justify-center w-7 h-7 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 font-bold text-xs">
                  {modIdx + 1}
                </span>
                <div>
                  <h4 className="text-sm font-semibold text-slate-900 dark:text-white">
                    {mod.title}
                  </h4>
                  {mod.description && (
                    <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-1">
                      {mod.description}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
                <span>{lessons.length} lessons</span>
                <ChevronDown
                  className={`w-4 h-4 text-slate-400 transition-transform duration-200 ${
                    isOpen ? 'rotate-180' : ''
                  }`}
                />
              </div>
            </button>

            {/* Lessons List */}
            {isOpen && (
              <div className="divide-y divide-slate-100 dark:divide-slate-800/60 bg-white dark:bg-slate-900">
                {lessons.map((lesson) => {
                  const isCompleted = completedLessonIds.includes(lesson._id);
                  const isCurrent = currentLessonId === lesson._id;

                  return (
                    <div
                      key={lesson._id}
                      onClick={() => onSelectLesson && onSelectLesson(lesson)}
                      className={`flex items-center justify-between p-3.5 sm:px-5 transition-colors ${
                        onSelectLesson ? 'cursor-pointer' : ''
                      } ${
                        isCurrent
                          ? 'bg-indigo-50/80 dark:bg-indigo-950/50 border-l-4 border-indigo-600'
                          : 'hover:bg-slate-50 dark:hover:bg-slate-800/40'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        {isCompleted ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                        ) : lesson.isFreePreview || onSelectLesson ? (
                          <PlayCircle
                            className={`w-4 h-4 shrink-0 ${
                              isCurrent ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-400'
                            }`}
                          />
                        ) : (
                          <Lock className="w-4 h-4 text-slate-400 shrink-0" />
                        )}

                        <span
                          className={`text-xs sm:text-sm font-medium truncate ${
                            isCurrent
                              ? 'text-indigo-600 dark:text-indigo-400 font-semibold'
                              : 'text-slate-700 dark:text-slate-300'
                          }`}
                        >
                          {lesson.title}
                        </span>
                      </div>

                      <div className="flex items-center gap-2 shrink-0 text-xs">
                        {lesson.isFreePreview && !onSelectLesson && (
                          <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 text-[10px] font-semibold">
                            Preview
                          </span>
                        )}
                        <span className="text-slate-400">
                          {formatMinutes(lesson.duration)}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

export default CurriculumAccordion;
