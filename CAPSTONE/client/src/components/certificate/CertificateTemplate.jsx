import React, { useRef, useState } from 'react';
import { Award, Download, CheckCircle, Share2, Printer, ShieldCheck } from 'lucide-react';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

const CertificateTemplate = ({ certificate }) => {
  const certRef = useRef(null);
  const [downloading, setDownloading] = useState(false);

  if (!certificate) return null;

  const formatDate = (dateStr) => {
    if (!dateStr) return new Date().toLocaleDateString();
    return new Date(dateStr).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const handleDownloadPDF = async () => {
    if (!certRef.current) return;
    setDownloading(true);

    try {
      const element = certRef.current;
      const canvas = await html2canvas(element, {
        scale: 2, // High resolution
        useCORS: true,
        logging: false,
      });

      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF({
        orientation: 'landscape',
        unit: 'px',
        format: [canvas.width, canvas.height],
      });

      pdf.addImage(imgData, 'PNG', 0, 0, canvas.width, canvas.height);
      pdf.save(`${certificate.certificateId || 'EduFlow-Certificate'}.pdf`);
    } catch (err) {
      console.error('Failed to generate PDF certificate:', err);
      window.print();
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="flex flex-col items-center gap-6 w-full max-w-4xl mx-auto">
      {/* Actions Bar */}
      <div className="w-full flex items-center justify-between bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm print:hidden">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-emerald-500" />
          <span className="text-sm font-semibold text-slate-800 dark:text-slate-200">
            Verified Academic Certificate
          </span>
          <span className="text-xs bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded text-slate-500 font-mono">
            {certificate.certificateId}
          </span>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => window.print()}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
          >
            <Printer className="w-4 h-4" />
            Print
          </button>
          <button
            onClick={handleDownloadPDF}
            disabled={downloading}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shadow-md shadow-indigo-600/20 transition-all hover:shadow-indigo-600/30"
          >
            <Download className="w-4 h-4" />
            {downloading ? 'Exporting PDF...' : 'Download PDF'}
          </button>
        </div>
      </div>

      {/* Printable Certificate Frame */}
      <div
        id="certificate-print-area"
        ref={certRef}
        className="w-full aspect-[1.414/1] bg-gradient-to-br from-amber-50/50 via-white to-indigo-50/30 dark:from-slate-900 dark:via-slate-900 dark:to-indigo-950/40 p-8 sm:p-12 rounded-3xl border-8 border-double border-amber-600/40 shadow-2xl relative flex flex-col justify-between overflow-hidden text-center select-none"
      >
        {/* Subtle background guilloche / watermark */}
        <div className="absolute inset-0 flex items-center justify-center opacity-[0.03] pointer-events-none">
          <Award className="w-[500px] h-[500px] text-slate-900 dark:text-white" />
        </div>

        {/* Top Header */}
        <div className="relative z-10">
          <div className="flex items-center justify-center gap-2 mb-2">
            <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-amber-500 to-amber-300 flex items-center justify-center shadow-md">
              <Award className="w-6 h-6 text-amber-950" />
            </div>
          </div>
          <h1 className="text-xs sm:text-sm font-bold uppercase tracking-[0.25em] text-amber-700 dark:text-amber-400">
            EduFlow Academy of Continuing Education
          </h1>
          <h2 className="text-2xl sm:text-4xl font-serif font-extrabold text-slate-900 dark:text-white mt-1 tracking-tight">
            Certificate of Completion
          </h2>
          <div className="w-28 h-1 bg-gradient-to-r from-amber-400 via-indigo-500 to-amber-400 mx-auto mt-3 rounded-full" />
        </div>

        {/* Recipient Body */}
        <div className="relative z-10 my-4 sm:my-6 space-y-2">
          <p className="text-xs sm:text-sm uppercase tracking-wider text-slate-500 dark:text-slate-400">
            This is proudly conferred upon
          </p>
          <h3 className="text-2xl sm:text-4xl font-extrabold text-indigo-900 dark:text-indigo-300 font-serif tracking-wide py-1">
            {certificate.studentName || 'Student Name'}
          </h3>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 max-w-xl mx-auto leading-relaxed">
            for successfully fulfilling all curriculum requirements, continuous hands-on labs, and achieving a passing grade on the final assessment for
          </p>
          <h4 className="text-lg sm:text-2xl font-bold text-slate-900 dark:text-white mt-1">
            {certificate.courseName || 'Course Title'}
          </h4>
        </div>

        {/* Signatures & Footer Metadata */}
        <div className="relative z-10 pt-4 border-t border-slate-200/80 dark:border-slate-800 flex items-end justify-between px-4 sm:px-8">
          {/* Issue Date */}
          <div className="text-left">
            <p className="text-xs font-semibold text-slate-900 dark:text-white">
              {formatDate(certificate.issueDate)}
            </p>
            <div className="w-28 h-0.5 bg-slate-300 dark:bg-slate-700 my-1" />
            <p className="text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Date of Issue
            </p>
          </div>

          {/* Golden Seal */}
          <div className="flex flex-col items-center">
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full border-4 border-dashed border-amber-500 bg-amber-50 dark:bg-amber-950/60 flex flex-col items-center justify-center shadow-lg transform -rotate-12">
              <Award className="w-6 h-6 text-amber-600 dark:text-amber-400" />
              <span className="text-[8px] font-bold text-amber-800 dark:text-amber-300 uppercase tracking-widest mt-0.5">
                VERIFIED
              </span>
            </div>
            <span className="text-[9px] font-mono text-slate-400 mt-1">
              ID: {certificate.certificateId}
            </span>
          </div>

          {/* Instructor Signature */}
          <div className="text-right">
            <p className="font-serif italic text-base sm:text-lg text-indigo-800 dark:text-indigo-400 font-bold">
              {certificate.instructorName || 'Prof. Sarah Jenkins'}
            </p>
            <div className="w-28 h-0.5 bg-slate-300 dark:bg-slate-700 my-1 ml-auto" />
            <p className="text-[10px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Lead Instructor
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CertificateTemplate;
