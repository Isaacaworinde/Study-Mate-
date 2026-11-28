import { useMemo, useState } from 'react';
import { BottomNav } from './components/BottomNav';
import { GpaScreen } from './components/GpaScreen';
import { HomeScreen } from './components/HomeScreen';
import { StudyBuddyScreen } from './components/StudyBuddyScreen';
import { INITIAL_GPA_COURSES } from './data/uccDefaults';
import { getUccClassification, UCC_GRADE_POINTS } from './types';
import type { GpaCourse, TabId } from './types';

export default function App() {
  const [activeTab, setActiveTab] = useState<TabId>('home');
  const [prefillNotes, setPrefillNotes] = useState<string>('');
  const [courses, setCourses] = useState<GpaCourse[]>(INITIAL_GPA_COURSES);

  const gpaStats = useMemo(() => {
    const totalCredits = courses.reduce((sum, c) => sum + (Number(c.credits) || 0), 0);
    const totalPoints = courses.reduce(
      (sum, c) => sum + (Number(c.credits) || 0) * (UCC_GRADE_POINTS[c.grade] ?? 0),
      0,
    );
    const gpa = totalCredits > 0 ? totalPoints / totalCredits : 0;
    const classification = getUccClassification(gpa);
    return { totalCredits, totalPoints, gpa, classification };
  }, [courses]);

  const handleOpenStudyBuddy = (topicHint?: string) => {
    if (topicHint) {
      setPrefillNotes(topicHint);
    }
    setActiveTab('study-buddy');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleChangeTab = (tab: TabId) => {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleUpdateCourse = (id: string, patch: Partial<Omit<GpaCourse, 'id'>>) => {
    setCourses((prev) => prev.map((c) => (c.id === id ? { ...c, ...patch } : c)));
  };

  const handleAddCourse = () => {
    const nextNumber = courses.length + 1;
    setCourses((prev) => [
      ...prev,
      {
        id: `course-${Date.now()}-${nextNumber}`,
        code: `ELE ${200 + nextNumber}`,
        credits: 3,
        grade: 'B+',
      },
    ]);
  };

  const handleRemoveCourse = (id: string) => {
    setCourses((prev) => (prev.length > 1 ? prev.filter((c) => c.id !== id) : prev));
  };

  return (
    <div className="min-h-screen bg-[#F8F9FA] text-[#202124]">
      <main className="mx-auto w-full max-w-lg px-4 pt-4 pb-24 lg:max-w-5xl lg:px-8 lg:pt-8">
        {activeTab === 'home' && (
          <HomeScreen
            currentGpa={gpaStats.gpa}
            currentClass={gpaStats.classification}
            onOpenStudyBuddy={handleOpenStudyBuddy}
            onOpenGpa={() => handleChangeTab('gpa')}
          />
        )}

        {activeTab === 'study-buddy' && (
          <StudyBuddyScreen
            prefillNotes={prefillNotes}
            onClearPrefill={() => setPrefillNotes('')}
          />
        )}

        {activeTab === 'gpa' && (
          <GpaScreen
            courses={courses}
            gpa={gpaStats.gpa}
            totalCredits={gpaStats.totalCredits}
            totalPoints={gpaStats.totalPoints}
            classification={gpaStats.classification}
            onUpdateCourse={handleUpdateCourse}
            onAddCourse={handleAddCourse}
            onRemoveCourse={handleRemoveCourse}
          />
        )}
      </main>

      <BottomNav activeTab={activeTab} onChangeTab={handleChangeTab} />
    </div>
  );
}
