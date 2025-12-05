import React, { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import { LEVEL_CONFIGS } from './constants';
import { LevelType, CardData, DeckCard, ExecutionResult, Subject, Challenge } from './types';
import { PunchCard } from './components/PunchCard';
import { Terminal } from './components/Terminal';
import { SubjectModal } from './components/SubjectModal';
import { SubjectDisplay } from './components/SubjectDisplay';
import { ChallengePanel } from './components/ChallengePanel';
import { ProgressDisplay } from './components/ProgressDisplay';
import { LoadingSkeleton } from './components/LoadingSkeleton';
import { compileDeck } from './services/geminiService';
import { generateSubjects, createCustomSubject, validateSubject } from './services/subjectGenerator';
import { generateChallenge } from './services/challengeGenerator';
import { generateLibrary } from './services/cardLibraryManager';
import { progressTracker } from './services/progressTracker';

const App = () => {
  const [currentLevel, setCurrentLevel] = useState<LevelType | null>(null);
  const [currentSubject, setCurrentSubject] = useState<Subject | null>(null);
  const [availableSubjects, setAvailableSubjects] = useState<Subject[]>([]);
  const [showSubjectModal, setShowSubjectModal] = useState(false);
  const [currentChallenge, setCurrentChallenge] = useState<Challenge | null>(null);
  const [currentLibrary, setCurrentLibrary] = useState<CardData[]>([]);
  const [deck, setDeck] = useState<DeckCard[]>([]);
  const [result, setResult] = useState<ExecutionResult | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isLoadingSubjects, setIsLoadingSubjects] = useState(false);
  const [isLoadingChallenge, setIsLoadingChallenge] = useState(false);
  const [customSubjectInput, setCustomSubjectInput] = useState('');
  const [customSubjectError, setCustomSubjectError] = useState('');
  const [suggestion, setSuggestion] = useState<{title: string, reason: string} | null>(null);
  const [showAboutModal, setShowAboutModal] = useState(false);
  const [completedChallenges, setCompletedChallenges] = useState<string[]>([]);
  const [highlightedCardIds, setHighlightedCardIds] = useState<string[]>([]);
  const [showCompletionFeedback, setShowCompletionFeedback] = useState(false);
  const [successRate, setSuccessRate] = useState(100);
  const [currentStreak, setCurrentStreak] = useState(0);
  const [showResetModal, setShowResetModal] = useState(false);
  const [showExportModal, setShowExportModal] = useState(false);
  const [exportData, setExportData] = useState('');
  const [importData, setImportData] = useState('');
  const [importError, setImportError] = useState('');
  const [showProgressModal, setShowProgressModal] = useState(false);
  const [showChallengeModal, setShowChallengeModal] = useState(false);
  const [isProgressExpanded, setIsProgressExpanded] = useState(true);
  const [isChallengeExpanded, setIsChallengeExpanded] = useState(true);
  const [activePanel, setActivePanel] = useState<'library' | 'cards' | null>('cards');
  const [showWelcomeOverlay, setShowWelcomeOverlay] = useState(true);
  const [processingStep, setProcessingStep] = useState<string>('');
  const [showProcessingModal, setShowProcessingModal] = useState(false);
  const [sessionRestored, setSessionRestored] = useState(false);
  const [terminalWidth, setTerminalWidth] = useState(400);
  const [isResizing, setIsResizing] = useState(false);
  const [showApiNotice, setShowApiNotice] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Restore session AFTER welcome is dismissed
  // Show API notice when loading
  useEffect(() => {
    if (isLoadingSubjects || isLoadingChallenge) {
      setShowApiNotice(true);
    } else {
      // Keep showing for a moment after loading completes
      const timer = setTimeout(() => setShowApiNotice(false), 1000);
      return () => clearTimeout(timer);
    }
  }, [isLoadingSubjects, isLoadingChallenge]);

  // Restore session AFTER welcome is dismissed
  useEffect(() => {
    if (sessionRestored) return; // Only run once
    
    const restoreSession = async () => {
      const savedProgress = progressTracker.loadProgress();
      
      if (savedProgress && !showWelcomeOverlay) {
        // Restore level
        setCurrentLevel(savedProgress.level);
        
        // Restore completed challenges and stats
        setCompletedChallenges(savedProgress.completedChallenges);
        setSuccessRate(Math.round(savedProgress.successRate * 100));
        setCurrentStreak(savedProgress.currentStreak);
        
        // Restore subject if available
        if (savedProgress.currentSubject) {
          const subject: Subject = {
            id: savedProgress.currentSubject.id,
            name: savedProgress.currentSubject.name,
            icon: savedProgress.currentSubject.icon,
            description: savedProgress.currentSubject.description,
            level: savedProgress.currentSubject.level,
            category: savedProgress.currentSubject.category as any,
            keywords: savedProgress.currentSubject.keywords,
            isCustom: savedProgress.currentSubject.isCustom
          };
          
          setCurrentSubject(subject);
          
          // Generate a new challenge for the restored subject
          try {
            setIsLoadingChallenge(true);
            const challenge = await generateChallenge(
              savedProgress.level,
              subject,
              savedProgress.completedChallenges
            );
            setCurrentChallenge(challenge);
            
            // Generate card library
            const library = await generateLibrary(challenge, subject, savedProgress.level);
            const allCards = [
              ...library.requiredCards,
              ...library.optionalCards,
              ...library.advancedCards
            ];
            setCurrentLibrary(allCards);
          } catch (error) {
            console.error('Failed to restore challenge:', error);
          } finally {
            setIsLoadingChallenge(false);
          }
        } else {
          // Level exists but no subject - show subject selection modal
          setIsLoadingSubjects(true);
          setShowSubjectModal(true);
          try {
            const subjects = await generateSubjects(savedProgress.level, 6);
            setAvailableSubjects(subjects);
          } catch (error) {
            console.error('Failed to generate subjects:', error);
            setAvailableSubjects([]);
          } finally {
            setIsLoadingSubjects(false);
          }
        }
      }
    };
    
    restoreSession();
    setSessionRestored(true);
  }, [showWelcomeOverlay, sessionRestored]);

  const handleLevelSelect = async (level: LevelType) => {
    setCurrentLevel(level);
    setDeck([]);
    setResult(null);
    setSuggestion(null);
    setCurrentChallenge(null);
    setCurrentSubject(null);
    setCurrentLibrary([]);
    
    // Update progress tracker with new level
    progressTracker.updateLevel(level);
    
    // Generate subjects for this level
    setIsLoadingSubjects(true);
    setShowSubjectModal(true);
    try {
      const subjects = await generateSubjects(level, 6);
      setAvailableSubjects(subjects);
    } catch (error) {
      console.error('Failed to generate subjects:', error);
      // Fallback subjects will be provided by the service
      setAvailableSubjects([]);
    } finally {
      setIsLoadingSubjects(false);
    }
  };

  const handleSubjectSelect = async (subject: Subject) => {
    setCurrentSubject(subject);
    setShowSubjectModal(false);
    setIsLoadingChallenge(true);
    
    // Save subject to progress tracker
    progressTracker.updateCurrentSubject({
      id: subject.id,
      name: subject.name,
      icon: subject.icon,
      description: subject.description,
      level: subject.level,
      category: subject.category,
      keywords: subject.keywords,
      isCustom: subject.isCustom
    });
    
    try {
      // Generate challenge for this subject
      const challenge = await generateChallenge(
        currentLevel!,
        subject,
        completedChallenges
      );
      setCurrentChallenge(challenge);
      
      // Generate subject-specific card library
      const library = await generateLibrary(challenge, subject, currentLevel!);
      const allCards = [
        ...library.requiredCards,
        ...library.optionalCards,
        ...library.advancedCards
      ];
      setCurrentLibrary(allCards);
      
      // Clear deck for new challenge
      setDeck([]);
      setResult(null);
      setSuggestion(null);
    } catch (error) {
      console.error('Failed to generate challenge:', error);
    } finally {
      setIsLoadingChallenge(false);
    }
  };

  const handleCustomSubject = async () => {
    if (!customSubjectInput.trim()) {
      setCustomSubjectError('Please enter a subject name');
      return;
    }

    setIsLoadingSubjects(true);
    setCustomSubjectError('');
    
    try {
      // Validate the custom subject
      const validation = await validateSubject(customSubjectInput, currentLevel!);
      
      if (!validation.valid) {
        setCustomSubjectError(validation.reason || 'Invalid subject');
        if (validation.suggestions && validation.suggestions.length > 0) {
          setCustomSubjectError(
            `${validation.reason}\n\nSuggestions: ${validation.suggestions.join(', ')}`
          );
        }
        setIsLoadingSubjects(false);
        return;
      }

      // Create the custom subject
      const customSubject = await createCustomSubject(currentLevel!, customSubjectInput);
      
      // Select it immediately
      await handleSubjectSelect(customSubject);
      setCustomSubjectInput('');
    } catch (error) {
      console.error('Failed to create custom subject:', error);
      setCustomSubjectError('Failed to create custom subject. Please try again.');
    } finally {
      setIsLoadingSubjects(false);
    }
  };

  const handleChangeSubject = useCallback(() => {
    setShowSubjectModal(true);
    setCustomSubjectInput('');
    setCustomSubjectError('');
  }, []);

  const handleDragStart = useCallback((e: React.DragEvent, card: CardData) => {
    e.dataTransfer.setData('card', JSON.stringify(card));
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    const cardData = e.dataTransfer.getData('card');
    if (cardData) {
      const card = JSON.parse(cardData) as CardData;
      const newDeckCard: DeckCard = {
        ...card,
        instanceId: Math.random().toString(36).substring(2, 11)
      };
      setDeck(prev => [...prev, newDeckCard]);
      
      // Auto-scroll to bottom of deck
      setTimeout(() => {
        if(scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
      }, 100);
    }
  }, []);

  const removeCard = useCallback((instanceId: string) => {
    setDeck(prev => prev.filter(c => c.instanceId !== instanceId));
  }, []);

  const handleExecute = async () => {
    if (!currentLevel || !currentChallenge) return;
    setIsProcessing(true);
    setResult(null);
    setHighlightedCardIds([]);
    setShowProcessingModal(true);
    
    // Simulate vintage processing steps
    setProcessingStep(`Reading ${deck.length} punch cards...`);
    await new Promise(resolve => setTimeout(resolve, 800));
    
    setProcessingStep('Feeding cards through AI reader...');
    await new Promise(resolve => setTimeout(resolve, 800));
    
    setProcessingStep('Compiling with Gemini AI...');
    await new Promise(resolve => setTimeout(resolve, 600));
    
    setProcessingStep('Executing on virtual mainframe...');
    
    // Compile and execute the deck
    const execResult = await compileDeck(deck, currentLevel);
    
    setProcessingStep('Processing complete!');
    await new Promise(resolve => setTimeout(resolve, 500));
    
    setShowProcessingModal(false);
    setResult(execResult);
    
    // Check if challenge is completed successfully
    if (execResult.success) {
      // Update stats
      const newStreak = currentStreak + 1;
      setCurrentStreak(newStreak);
      const newCompleted = [...completedChallenges, currentChallenge.id];
      setCompletedChallenges(newCompleted);
      
      // Update progress tracker
      progressTracker.updateStats(currentChallenge.id, 1, true);
      const metrics = progressTracker.getPerformanceMetrics();
      setSuccessRate(Math.round(metrics.successRate * 100));
      
      // Don't auto-reload - let user decide when to get new challenge
    } else {
      // Reset streak on failure
      setCurrentStreak(0);
      
      // Update progress tracker
      progressTracker.updateStats(currentChallenge.id, 1, false);
      const metrics = progressTracker.getPerformanceMetrics();
      setSuccessRate(Math.round(metrics.successRate * 100));
      
      // Optionally highlight helpful cards (mock implementation)
      // In a real implementation, this would use AI to suggest cards
      if (currentLibrary.length > 0) {
        const randomCard = currentLibrary[Math.floor(Math.random() * Math.min(3, currentLibrary.length))];
        setHighlightedCardIds([randomCard.id]);
        
        // Clear highlights after 5 seconds
        setTimeout(() => setHighlightedCardIds([]), 5000);
      }
    }
    
    setIsProcessing(false);
  };

  const handleResetProgress = useCallback(() => {
    progressTracker.resetProgress();
    setCurrentLevel(null);
    setCurrentSubject(null);
    setCurrentChallenge(null);
    setCurrentLibrary([]);
    setDeck([]);
    setResult(null);
    setCompletedChallenges([]);
    setSuccessRate(100);
    setCurrentStreak(0);
    setShowResetModal(false);
  }, []);

  const handleExportProgress = useCallback(() => {
    const exported = progressTracker.exportProgress();
    setExportData(exported);
    setShowExportModal(true);
  }, []);

  const handleImportProgress = useCallback(() => {
    try {
      setImportError('');
      progressTracker.importProgress(importData);
      
      // Reload the page to restore the imported state
      window.location.reload();
    } catch (error) {
      setImportError(error instanceof Error ? error.message : 'Failed to import progress');
    }
  }, [importData]);

  const handleCopyExport = useCallback(() => {
    navigator.clipboard.writeText(exportData);
  }, [exportData]);

  const handleDownloadExport = useCallback(() => {
    const blob = new Blob([exportData], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `punchcard-progress-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, [exportData]);

  const handleResizeStart = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    setIsResizing(true);
  }, []);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isResizing) return;
      const newWidth = window.innerWidth - e.clientX;
      setTerminalWidth(Math.max(300, Math.min(800, newWidth)));
    };

    const handleMouseUp = () => {
      setIsResizing(false);
    };

    if (isResizing) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
    }

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isResizing]);

  // Welcome / Level Select Screen
  if (!currentLevel) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center p-6 relative overflow-hidden">
        {/* Decorative background elements */}
        <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none" 
             style={{ backgroundImage: 'radial-gradient(#ffffff 1px, transparent 1px)', backgroundSize: '40px 40px' }}>
        </div>

        <div className="max-w-5xl w-full z-10">
          <div className="text-center mb-8">
            <h1 className="text-6xl font-black text-white mb-4 tracking-tight font-mono">
              PUNCHCARD<span className="text-cyan-400">.AI</span>
            </h1>
            {/* <p className="text-slate-400 text-xl max-w-2xl mx-auto mb-6">
              Tangible programming reborn. Select your clearance level to begin the simulation.
            </p>
             */}
            {/* App Summary */}
            <div className="max-w-3xl mx-auto bg-slate-800/50 border border-slate-700 rounded-xl p-6 mb-8">
              <h2 className="text-cyan-400 font-bold text-lg mb-3 flex items-center justify-center gap-2">
                <span>🎃</span> Resurrecting Dead Technology
              </h2>
              <p className="text-slate-300 text-sm leading-relaxed mb-4">
                Remember punch cards? Physical cards with holes that represented code, used from the 1950s-1980s. 
                One card = one line of code. Drop your deck, and your program scattered everywhere.
              </p>
              <p className="text-slate-300 text-sm leading-relaxed">
                <span className="text-cyan-400 font-semibold">PunchCard.AI</span> brings this tactile programming experience back to life with modern AI. 
                Drag visual cards to build programs, and watch as AI compiles them into real code. 
                Learn programming through the physical metaphor of the past, powered by the intelligence of the future.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {Object.values(LEVEL_CONFIGS).map((level) => (
              <button
                key={level.id}
                onClick={() => handleLevelSelect(level.id)}
                className="group relative bg-white hover:bg-cyan-50 transition-all duration-300 rounded-2xl p-6 text-left hover:-translate-y-2 hover:shadow-2xl hover:shadow-cyan-500/20"
              >
                <div className={`absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity text-6xl grayscale group-hover:grayscale-0`}>
                  {level.icon}
                </div>
                <div className={`w-12 h-12 rounded-lg ${level.color} mb-4 flex items-center justify-center text-2xl shadow-lg`}>
                  {level.icon}
                </div>
                <h3 className="text-xl font-bold text-slate-900 mb-2">{level.title}</h3>
                <p className="text-slate-500 text-sm leading-relaxed">{level.description}</p>
                <div className="mt-6 flex items-center text-xs font-bold uppercase tracking-wider text-slate-400 group-hover:text-slate-800">
                  Initialize &rarr;
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  const activeConfig = LEVEL_CONFIGS[currentLevel];

  // Main Workspace
  return (
    <div className="flex flex-col h-screen bg-slate-50">
      {/* Resurrection Theme Banner */}
      <div className="bg-gradient-to-r from-orange-500 via-red-500 to-pink-500 text-white px-6 py-2 flex items-center justify-center gap-3 text-sm font-semibold shadow-lg">
        <span className="text-xl">🎃</span>
        <span>RESURRECTING DEAD TECHNOLOGY</span>
        <span className="opacity-75">|</span>
        <span className="opacity-90">Punch Cards (1950s-1980s) + Modern AI (2025)</span>
        <span className="opacity-75">|</span>
        <span className="opacity-90">Bringing obsolete tech back to life</span>
      </div>

      {/* Header */}
      <header className="bg-white border-b border-slate-200 px-6 py-4 flex justify-between items-center shadow-sm z-20">
        <div className="flex items-center gap-4">
            <h1 className="text-2xl font-black text-slate-800 tracking-tighter cursor-pointer" onClick={() => setCurrentLevel(null)}>
                PUNCHCARD<span className="text-cyan-600">.AI</span>
            </h1>
            <div className={`px-3 py-1 rounded-full text-xs font-bold text-white ${activeConfig.color} shadow-sm`}>
                {activeConfig.title.toUpperCase()}
            </div>
            {currentSubject && (
              <div className="px-3 py-1 rounded-full text-xs font-bold bg-purple-100 text-purple-800 shadow-sm">
                {currentSubject.icon} {currentSubject.name}
              </div>
            )}
        </div>
        <div className="flex items-center gap-4">
            <button 
                onClick={() => setShowProgressModal(true)}
                className="text-slate-500 hover:text-green-600 font-medium text-sm transition-colors flex items-center gap-1"
            >
                <span>📊</span> Progress
            </button>
            <div className="h-8 w-[1px] bg-slate-200"></div>
            <button 
                onClick={() => setShowChallengeModal(true)}
                className="text-slate-500 hover:text-blue-600 font-medium text-sm transition-colors flex items-center gap-1"
            >
                <span>🎯</span> Challenge
            </button>
            <div className="h-8 w-[1px] bg-slate-200"></div>
            <div className="relative group">
              <button 
                  className="text-slate-500 hover:text-slate-800 font-medium text-sm transition-colors flex items-center gap-1"
              >
                  <span>⚙️</span> Settings
              </button>
              <div className="absolute right-0 top-full mt-2 bg-white border border-slate-200 rounded-lg shadow-xl py-2 min-w-[180px] opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-50">
                <button
                  onClick={handleChangeSubject}
                  className="w-full px-4 py-2 text-left text-sm text-slate-700 hover:bg-slate-100 flex items-center gap-2"
                >
                  <span>🔄</span> Change Subject
                </button>
                <button
                  onClick={() => setCurrentLevel(null)}
                  className="w-full px-4 py-2 text-left text-sm text-slate-700 hover:bg-slate-100 flex items-center gap-2"
                >
                  <span>📊</span> Change Level
                </button>
                <button
                  onClick={handleExportProgress}
                  className="w-full px-4 py-2 text-left text-sm text-slate-700 hover:bg-slate-100 flex items-center gap-2"
                >
                  <span>💾</span> Export Progress
                </button>
                <button
                  onClick={() => setShowAboutModal(true)}
                  className="w-full px-4 py-2 text-left text-sm text-slate-700 hover:bg-slate-100 flex items-center gap-2"
                >
                  <span>ℹ️</span> About
                </button>
              </div>
            </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex overflow-hidden">
        
        {/* Icon Sidebar */}
        <div className="w-16 bg-slate-800 border-r border-slate-700 flex flex-col items-center py-4 gap-2">
          <button
            onClick={() => setActivePanel(activePanel === 'library' ? null : 'library')}
            className={`w-12 h-12 rounded-lg flex items-center justify-center text-2xl transition-all ${
              activePanel === 'library' 
                ? 'bg-cyan-600 shadow-lg' 
                : 'bg-slate-700 hover:bg-slate-600'
            }`}
            title="Library Info"
          >
            🗃️
          </button>
          <button
            onClick={() => setActivePanel(activePanel === 'cards' ? null : 'cards')}
            className={`w-12 h-12 rounded-lg flex items-center justify-center text-2xl transition-all ${
              activePanel === 'cards' 
                ? 'bg-cyan-600 shadow-lg' 
                : 'bg-slate-700 hover:bg-slate-600'
            }`}
            title="Cards"
          >
            🃏
          </button>
        </div>

        {/* Sliding Panels */}
        <div className={`transition-all duration-300 ease-in-out ${
          activePanel ? 'w-80' : 'w-0'
        } bg-slate-100 border-r border-slate-200 flex flex-col overflow-hidden`}>
          
          {/* Library Panel */}
          {activePanel === 'library' && currentSubject && (
            <div className="w-80 h-full flex flex-col overflow-hidden">
              <div className="p-4 bg-white border-b border-slate-200 flex-shrink-0">
                <h2 className="font-bold text-slate-700 flex items-center gap-2">
                  <span className="text-lg">🗃️</span> Library Info
                </h2>
                <p className="text-xs text-slate-500 mt-1">Subject & Progress</p>
              </div>
              
              <div className="flex-1 overflow-y-auto">
                <SubjectDisplay 
                  subject={currentSubject} 
                  onChangeSubject={handleChangeSubject}
                />
              </div>
            </div>
          )}

          {/* Cards Panel */}
          {activePanel === 'cards' && (
            <div className="w-80 h-full flex flex-col overflow-hidden">
              <div className="p-4 bg-white border-b border-slate-200 flex-shrink-0">
                <h2 className="font-bold text-slate-700 flex items-center gap-2">
                  <span className="text-lg">🃏</span> Cards
                </h2>
                <p className="text-xs text-slate-500 mt-1">Drag cards to the deck</p>
              </div>
              
              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {isLoadingChallenge ? (
                  <div className="space-y-4">
                    <div className="flex items-center justify-center py-4">
                      <div className="text-center">
                        <div className="text-4xl mb-2 animate-spin">⚙️</div>
                        <p className="text-sm text-slate-600 font-semibold">Generating challenge...</p>
                        <p className="text-xs text-slate-500 mt-1">This may take 10-15 seconds</p>
                      </div>
                    </div>
                    <LoadingSkeleton type="card" count={8} />
                  </div>
                ) : currentLibrary.length > 0 ? (
                  currentLibrary.map(card => (
                    <PunchCard 
                        key={card.id} 
                        data={card} 
                        onDragStart={handleDragStart}
                        isHighlighted={highlightedCardIds.includes(card.id)}
                    />
                  ))
                ) : (
                  <div className="flex items-center justify-center h-full">
                    <p className="text-sm text-slate-500 text-center">
                      Select a subject to start
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Middle: Deck (Drop Zone) */}
        <div 
            className="flex-1 bg-slate-200/50 relative flex flex-col"
            onDragOver={(e) => e.preventDefault()}
            onDrop={handleDrop}
        >
            <div className="absolute inset-0 opacity-5 pointer-events-none"
                 style={{ backgroundImage: 'linear-gradient(#000 1px, transparent 1px), linear-gradient(90deg, #000 1px, transparent 1px)', backgroundSize: '20px 20px' }}>
            </div>
            
            <div className="p-4 z-10">
                <div className="flex justify-between items-center mb-2">
                  <h2 className="font-bold text-slate-700 text-lg">Program Deck</h2>
                  {suggestion && (
                      <div className="bg-yellow-100 text-yellow-800 text-xs px-3 py-1.5 rounded-full border border-yellow-200 shadow-sm animate-bounce">
                          💡 Tip: Try adding <b>{suggestion.title}</b> next?
                      </div>
                  )}
                </div>
                {deck.length > 0 && (
                  <div className="bg-blue-50 border border-blue-200 rounded-lg px-3 py-2 text-xs text-blue-700">
                    <span className="font-semibold">🎴 {deck.length} punch card{deck.length !== 1 ? 's' : ''} loaded</span>
                    <span className="mx-2">→</span>
                    <span>Ready to feed through AI reader</span>
                  </div>
                )}
            </div>

            <div 
                ref={scrollRef}
                className="flex-1 overflow-y-auto p-6 space-y-0 z-10 scroll-smooth pb-24"
            >
                {deck.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center text-slate-400 border-2 border-dashed border-slate-300 rounded-xl">
                        <div className="text-4xl mb-4 opacity-50">⬇️</div>
                        <p className="font-mono text-sm">DROP CARDS HERE TO SEQUENCE</p>
                    </div>
                ) : (
                    deck.map((card, idx) => (
                        <div key={card.instanceId} className="relative group">
                            {idx > 0 && <div className="h-4 w-1 bg-slate-300 mx-auto my-1 rounded-full"></div>}
                            <PunchCard 
                                data={card} 
                                index={idx}
                                onDragStart={handleDragStart}
                                inDeck
                                onRemove={() => removeCard(card.instanceId)}
                            />
                        </div>
                    ))
                )}
            </div>

            {/* Floating Action Buttons */}
            <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-20 flex gap-3">
                <button
                    onClick={handleExecute}
                    disabled={isProcessing || deck.length === 0}
                    className={`
                        shadow-xl flex items-center gap-2 px-6 py-3 rounded-full font-bold text-white text-sm transition-all
                        ${isProcessing 
                            ? 'bg-slate-700 cursor-not-allowed' 
                            : 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:scale-105 hover:shadow-blue-500/50'
                        }
                    `}
                >
                    {isProcessing ? '⚙️ PROCESSING...' : '▶️ RUN PROGRAM'}
                </button>
                <button
                    onClick={handleChangeSubject}
                    disabled={isProcessing}
                    className="shadow-xl flex items-center gap-2 px-6 py-3 rounded-full font-bold text-white text-sm transition-all bg-gradient-to-r from-purple-600 to-pink-600 hover:scale-105 hover:shadow-purple-500/50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    🔄 RELOAD
                </button>
            </div>
        </div>

        {/* Right: Results Terminal */}
        <div className="relative flex">
          {/* Resize Handle */}
          <div
            onMouseDown={handleResizeStart}
            className={`w-1 bg-slate-700 hover:bg-cyan-500 cursor-col-resize transition-colors ${
              isResizing ? 'bg-cyan-500' : ''
            }`}
            style={{ cursor: 'col-resize' }}
          />
          <div 
            className="bg-slate-900 border-l border-slate-700 flex flex-col p-4"
            style={{ width: `${terminalWidth}px` }}
          >
            <Terminal result={result} loading={isProcessing} />
          </div>
        </div>

      </main>

      {/* Subject Selection Modal */}
      {!showWelcomeOverlay && (
        <SubjectModal
          isOpen={showSubjectModal}
          level={currentLevel!}
          availableSubjects={availableSubjects}
          isLoadingSubjects={isLoadingSubjects}
          customSubjectInput={customSubjectInput}
          customSubjectError={customSubjectError}
          onSubjectSelect={handleSubjectSelect}
          onCustomSubjectChange={setCustomSubjectInput}
          onCustomSubjectSubmit={handleCustomSubject}
        />
      )}



      {/* About Modal */}
      {showAboutModal && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-6" onClick={() => setShowAboutModal(false)}>
          <div className="bg-white border border-slate-200 rounded-2xl max-w-2xl w-full max-h-[85vh] overflow-y-auto relative shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="sticky top-0 bg-white border-b border-slate-200 px-8 py-4 flex justify-between items-center">
              <h2 className="text-2xl font-black text-slate-800 font-mono">
                PUNCHCARD<span className="text-cyan-600">.AI</span>
              </h2>
              <button 
                onClick={() => setShowAboutModal(false)}
                className="text-slate-400 hover:text-slate-800 text-2xl font-bold"
              >
                ✕
              </button>
            </div>
            
            <div className="p-8 space-y-6">
              <div>
                <h3 className="text-cyan-600 font-bold text-lg mb-3 flex items-center gap-2">
                  <span>🎃</span> The Dead Technology
                </h3>
                <p className="text-sm leading-relaxed text-slate-700">
                  <span className="font-semibold text-slate-900">Punch Cards (1950s-1980s):</span> Physical cards with holes representing data and instructions. 
                  One card equaled one line of code. Programmers held their code, arranged cards in sequence, and fed them to massive computers. 
                  Drop your deck? Your program scattered everywhere—the infamous "dropped deck" problem.
                </p>
                <p className="text-sm leading-relaxed text-slate-700 mt-2">
                  <span className="font-semibold text-slate-900">Why they died:</span> Slow (max 200 cards/minute), no interactive debugging, 
                  physical fragility, and the rise of terminals and interactive computing.
                </p>
              </div>

              <div>
                <h3 className="text-cyan-600 font-bold text-lg mb-3 flex items-center gap-2">
                  <span>⚡</span> The Resurrection
                </h3>
                <p className="text-sm leading-relaxed text-slate-700">
                  <span className="font-semibold text-slate-900">PunchCard.AI</span> brings back the tactile, visual nature of punch card programming 
                  with modern AI intelligence. Drag and drop visual cards to build programs, just like arranging physical punch cards—but without the risk of dropping them!
                </p>
              </div>

              <div>
                <h3 className="text-cyan-600 font-bold text-lg mb-3 flex items-center gap-2">
                  <span>🚀</span> What We're Building
                </h3>
                <ul className="text-sm space-y-2 text-slate-700">
                  <li className="flex gap-2">
                    <span className="text-cyan-600">•</span>
                    <span><span className="font-semibold text-slate-900">Dynamic AI Challenges:</span> Gemini generates unique programming challenges for each level</span>
                  </li>
                  <li className="flex gap-2">
                    <span className="text-cyan-600">•</span>
                    <span><span className="font-semibold text-slate-900">Real Code Execution:</span> Your card sequences compile to actual code that runs in real-time</span>
                  </li>
                  <li className="flex gap-2">
                    <span className="text-cyan-600">•</span>
                    <span><span className="font-semibold text-slate-900">Intelligent Feedback:</span> AI analyzes your solutions and provides educational guidance</span>
                  </li>
                  <li className="flex gap-2">
                    <span className="text-cyan-600">•</span>
                    <span><span className="font-semibold text-slate-900">Adaptive Learning:</span> Card libraries and difficulty adjust to your progress</span>
                  </li>
                  <li className="flex gap-2">
                    <span className="text-cyan-600">•</span>
                    <span><span className="font-semibold text-slate-900">Built with Kiro:</span> Showcasing spec-driven development, agent hooks, steering docs, and MCP integration</span>
                  </li>
                </ul>
              </div>

              <div className="pt-4 border-t border-slate-200">
                <p className="text-xs text-slate-500 text-center">
                  A Kiroween Hackathon Project • Resurrection Category • Built with Kiro AI IDE
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Progress Modal */}
      {showProgressModal && currentSubject && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-6" onClick={() => setShowProgressModal(false)}>
          <div className="bg-white border border-slate-200 rounded-2xl max-w-md w-full relative shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="sticky top-0 bg-white border-b border-slate-200 px-6 py-4 flex justify-between items-center rounded-t-2xl">
              <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                <span>📊</span> Your Progress
              </h2>
              <button 
                onClick={() => setShowProgressModal(false)}
                className="text-slate-400 hover:text-slate-800 text-2xl font-bold"
              >
                ✕
              </button>
            </div>
            <div className="p-6">
              <ProgressDisplay
                completedChallenges={completedChallenges.length}
                successRate={successRate}
                currentStreak={currentStreak}
                level={activeConfig.title}
              />
            </div>
          </div>
        </div>
      )}

      {/* Challenge Modal */}
      {showChallengeModal && currentChallenge && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-6" onClick={() => setShowChallengeModal(false)}>
          <div className="bg-white border border-slate-200 rounded-2xl max-w-2xl w-full relative shadow-2xl max-h-[85vh] overflow-hidden flex flex-col" onClick={(e) => e.stopPropagation()}>
            <div className="sticky top-0 bg-white border-b border-slate-200 px-6 py-4 flex justify-between items-center flex-shrink-0">
              <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                <span>🎯</span> Current Challenge
              </h2>
              <button 
                onClick={() => setShowChallengeModal(false)}
                className="text-slate-400 hover:text-slate-800 text-2xl font-bold"
              >
                ✕
              </button>
            </div>
            <div className="p-6 overflow-y-auto flex-1">
              <ChallengePanel 
                challenge={currentChallenge}
                isCompleted={showCompletionFeedback}
              />
            </div>
          </div>
        </div>
      )}

      {/* Welcome Overlay - Shows on Every Load */}
      {showWelcomeOverlay && (
        <div className="fixed inset-0 bg-black/90 flex items-center justify-center z-[100] p-6">
          <div className="bg-white border-4 border-orange-500 rounded-2xl max-w-2xl w-full relative shadow-2xl">
            <div className="bg-gradient-to-r from-orange-500 to-pink-500 px-6 py-4 rounded-t-2xl">
              <h2 className="text-2xl font-black text-white flex items-center gap-2">
                <span className="text-3xl">🎃</span> Welcome to PunchCard.AI!
              </h2>
              <p className="text-white/90 mt-1 font-semibold text-sm">Resurrecting 1960s Technology with Modern AI</p>
            </div>
            
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-slate-100 p-4 rounded-xl border-2 border-slate-300">
                  <h3 className="font-bold text-slate-800 mb-2 flex items-center gap-2 text-sm">
                    <span className="text-xl">📇</span> 1960s: Physical Punch Cards
                  </h3>
                  <ul className="text-xs text-slate-700 space-y-1">
                    <li>• Physical cards with holes</li>
                    <li>• One card = one instruction</li>
                    <li>• Fed through card readers</li>
                    <li>• Processed by mainframes</li>
                    <li>• Drop your deck = disaster!</li>
                  </ul>
                </div>
                
                <div className="bg-gradient-to-br from-cyan-50 to-blue-50 p-4 rounded-xl border-2 border-cyan-300">
                  <h3 className="font-bold text-slate-800 mb-2 flex items-center gap-2 text-sm">
                    <span className="text-xl">🤖</span> 2025: AI-Powered Cards
                  </h3>
                  <ul className="text-xs text-slate-700 space-y-1">
                    <li>• Visual drag & drop cards</li>
                    <li>• AI compiles to modern code</li>
                    <li>• Instant execution in browser</li>
                    <li>• Intelligent feedback</li>
                    <li>• No physical cards to drop!</li>
                  </ul>
                </div>
              </div>

              <div className="bg-yellow-50 border-2 border-yellow-300 rounded-xl p-4">
                <h3 className="font-bold text-yellow-900 mb-2 flex items-center gap-2 text-sm">
                  <span className="text-xl">✨</span> How It Works
                </h3>
                <div className="flex items-center justify-between text-xs">
                  <div className="text-center flex-1">
                    <div className="text-2xl mb-1">🃏</div>
                    <div className="font-semibold text-slate-800 text-xs">1. Drag Cards</div>
                    <div className="text-slate-600 text-[10px]">Build program</div>
                  </div>
                  <div className="text-xl text-slate-400">→</div>
                  <div className="text-center flex-1">
                    <div className="text-2xl mb-1">🎴</div>
                    <div className="font-semibold text-slate-800 text-xs">2. Feed Reader</div>
                    <div className="text-slate-600 text-[10px]">Click RUN</div>
                  </div>
                  <div className="text-xl text-slate-400">→</div>
                  <div className="text-center flex-1">
                    <div className="text-2xl mb-1">🤖</div>
                    <div className="font-semibold text-slate-800 text-xs">3. AI Compiles</div>
                    <div className="text-slate-600 text-[10px]">Gemini converts</div>
                  </div>
                  <div className="text-xl text-slate-400">→</div>
                  <div className="text-center flex-1">
                    <div className="text-2xl mb-1">💻</div>
                    <div className="font-semibold text-slate-800 text-xs">4. Execute</div>
                    <div className="text-slate-600 text-[10px]">See results</div>
                  </div>
                </div>
              </div>

              <button
                onClick={() => {
                  setShowWelcomeOverlay(false);
                  setSessionRestored(false); // Allow session restoration
                }}
                className="w-full px-5 py-3 bg-gradient-to-r from-orange-500 to-pink-500 hover:from-orange-600 hover:to-pink-600 text-white rounded-xl font-bold text-base transition-all shadow-lg"
              >
                🚀 Start Programming with Punch Cards!
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Processing Modal - Vintage Style */}
      {showProcessingModal && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50">
          <div className="bg-slate-900 border-4 border-green-500 rounded-xl p-8 max-w-md w-full shadow-2xl">
            <div className="text-center">
              <div className="text-6xl mb-4 animate-pulse">🖥️</div>
              <h3 className="text-2xl font-bold text-green-400 mb-4 font-mono">MAINFRAME PROCESSING</h3>
              
              <div className="bg-black border-2 border-green-500 rounded-lg p-6 mb-4">
                <div className="text-green-400 font-mono text-sm space-y-2">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                    <span>{processingStep}</span>
                  </div>
                </div>
              </div>

              <div className="flex justify-center gap-1">
                {[...Array(8)].map((_, i) => (
                  <div
                    key={i}
                    className="w-2 h-8 bg-green-500 rounded-full animate-pulse"
                    style={{ animationDelay: `${i * 0.1}s` }}
                  ></div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Reset Progress Modal */}
      {showResetModal && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-6" onClick={() => setShowResetModal(false)}>
          <div className="bg-white border border-slate-200 rounded-2xl max-w-md w-full relative shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="px-8 py-6">
              <h2 className="text-2xl font-bold text-slate-800 mb-4 flex items-center gap-2">
                <span>⚠️</span> Reset Progress?
              </h2>
              <p className="text-slate-600 mb-6">
                This will permanently delete all your progress, including completed challenges, stats, and unlocked cards. 
                Consider exporting your progress first as a backup.
              </p>
              <div className="flex gap-3">
                <button
                  onClick={() => setShowResetModal(false)}
                  className="flex-1 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg font-medium transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleResetProgress}
                  className="flex-1 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-medium transition-colors flex items-center justify-center gap-2"
                >
                  <span>🗑️</span> Reset All
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Export Progress Modal */}
      {showExportModal && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-6" onClick={() => setShowExportModal(false)}>
          <div className="bg-white border border-slate-200 rounded-2xl max-w-2xl w-full relative shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="sticky top-0 bg-white border-b border-slate-200 px-8 py-4 flex justify-between items-center">
              <h2 className="text-2xl font-bold text-slate-800">Export Progress</h2>
              <button 
                onClick={() => setShowExportModal(false)}
                className="text-slate-400 hover:text-slate-800 text-2xl font-bold"
              >
                ✕
              </button>
            </div>
            
            <div className="p-8 space-y-4">
              <div>
                <p className="text-slate-600 mb-4">
                  Your progress has been exported as JSON. You can copy it to your clipboard or download it as a file.
                </p>
                <textarea
                  value={exportData}
                  readOnly
                  className="w-full h-64 p-4 bg-slate-50 border border-slate-200 rounded-lg font-mono text-xs resize-none"
                />
              </div>
              
              <div className="flex gap-3">
                <button
                  onClick={handleCopyExport}
                  className="flex-1 px-4 py-2 bg-cyan-600 hover:bg-cyan-700 text-white rounded-lg font-medium transition-colors flex items-center justify-center gap-2"
                >
                  <span>📋</span> Copy to Clipboard
                </button>
                <button
                  onClick={handleDownloadExport}
                  className="flex-1 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg font-medium transition-colors flex items-center justify-center gap-2"
                >
                  <span>⬇️</span> Download File
                </button>
                <button
                  onClick={() => {
                    setShowExportModal(false);
                    setShowResetModal(true);
                  }}
                  className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-medium transition-colors flex items-center justify-center gap-2"
                >
                  <span>🗑️</span> Reset
                </button>
              </div>

              <div className="pt-4 border-t border-slate-200">
                <h3 className="font-bold text-slate-800 mb-2">Import Progress</h3>
                <p className="text-sm text-slate-600 mb-3">
                  Paste exported JSON data here to restore your progress:
                </p>
                <textarea
                  value={importData}
                  onChange={(e) => setImportData(e.target.value)}
                  placeholder="Paste exported JSON here..."
                  className="w-full h-32 p-4 bg-slate-50 border border-slate-200 rounded-lg font-mono text-xs resize-none mb-2"
                />
                {importError && (
                  <p className="text-red-600 text-sm mb-2">{importError}</p>
                )}
                <button
                  onClick={handleImportProgress}
                  disabled={!importData.trim()}
                  className="w-full px-4 py-2 bg-purple-600 hover:bg-purple-700 disabled:bg-slate-300 disabled:cursor-not-allowed text-white rounded-lg font-medium transition-colors flex items-center justify-center gap-2"
                >
                  <span>📥</span> Import Progress
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* API Loading Notice */}
      {showApiNotice && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 transition-all duration-300">
          <div className="bg-gradient-to-r from-blue-600 to-cyan-600 text-white px-6 py-4 rounded-xl shadow-2xl border border-blue-400/30 animate-pulse">
            <div className="flex items-center gap-3">
              <div className="animate-spin text-2xl">⚙️</div>
              <div>
                <div className="font-bold text-sm">Generating with AI...</div>
                <div className="text-xs text-blue-100 mt-0.5">
                  Using free-tier API - this may take 10-15 seconds. Thank you for your patience!
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;