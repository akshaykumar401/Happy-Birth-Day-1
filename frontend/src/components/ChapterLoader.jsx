import { Snowflake } from 'lucide-react';
import { MedicalCrossBadge } from './MedicalChristmasIcons';

const ChapterLoader = ({ label = 'Preparing your winter chapter...' }) => (
  <div className="min-h-[60vh] w-full flex flex-col items-center justify-center p-6 text-center select-none">
    <div className="relative mb-4 flex items-center justify-center">
      <div className="w-16 h-16 rounded-full border-2 border-violet-200 border-t-violet-500 border-r-amber-400 animate-spin" />
      <div className="absolute">
        <MedicalCrossBadge size={34} className="animate-pulse" />
      </div>
    </div>
    <div className="inline-flex items-center gap-1.5 text-xs font-clinical-mono uppercase tracking-[0.2em] text-violet-700 font-semibold">
      <Snowflake className="w-3.5 h-3.5 text-sky-400 animate-spin-slow" />
      <span>{label}</span>
    </div>
  </div>
);

export default ChapterLoader;
