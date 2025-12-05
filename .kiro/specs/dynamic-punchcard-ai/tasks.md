# Implementation Plan

- [x] 1. Set up project infrastructure and testing framework





  - Install Vitest and fast-check for testing
  - Configure test scripts in package.json
  - Create test utilities and helpers
  - Set up test file structure matching source files
  - _Requirements: 5.1, 5.2_

- [ ] 2. Implement Subject Generator Service









  - Create `services/subjectGenerator.ts` with Subject interface and types
  - Implement `generateSubjects()` to create 6 diverse subject options per level using Gemini
  - Add subject categories (robotics, art, science, games, data, web, ai, custom)
  - Implement `createCustomSubject()` for user-defined subjects
  - Add `validateSubject()` to check appropriateness and educational value
  - Ensure subject diversity with keyword tracking
  - _Requirements: 8.1, 8.2, 8.3, 9.1, 9.2, 9.4, 9.5_

- [x] 2.1 Write property test for Subject Generator


  - **Property 8: Subject Diversity**
  - **Validates: Requirements 8.2**

- [x] 2.2 Write property test for custom subject validation


  - **Property 10: Custom Subject Validation**
  - **Validates: Requirements 9.2, 9.4, 9.5**


- [x] 3. Implement Challenge Generator Service




  - Create `services/challengeGenerator.ts` with Challenge interface and types
  - Update `generateChallenge()` to accept Subject parameter
  - Implement subject-aware challenge generation using Gemini API with structured JSON output
  - Add challenge history tracking to prevent repetition
  - Implement difficulty progression logic based on user performance
  - Add challenge validation against objectives and subject alignment
  - _Requirements: 1.1, 1.2, 1.3, 1.4, 8.3_

- [x] 3.1 Write property test for Challenge Generator


  - **Property 1: Challenge Uniqueness**
  - **Validates: Requirements 1.1, 1.3**

- [x] 3.2 Write property test for subject-challenge alignment


  - **Property 9: Subject-Challenge Alignment**
  - **Validates: Requirements 8.3**


- [x] 4. Implement Card Library Manager




  - Create `services/cardLibraryManager.ts` with DynamicCardLibrary interface
  - Update `generateLibrary()` to accept Subject parameter and create subject-specific card sets using Gemini
  - Add card categorization logic (required, optional, advanced)
  - Implement `suggestNextCard()` with context-aware suggestions
  - Add `highlightRelevantCards()` for visual hints
  - Ensure cards match subject theme (e.g., music-themed cards for Music subject)
  - _Requirements: 1.5, 4.1, 4.2, 4.3, 4.4, 4.5, 8.3_

- [x] 4.1 Write property test for Card Library Manager


  - **Property 2: Card Library Completeness**
  - **Validates: Requirements 1.5, 4.1**

- [x] 4.2 Write property test for card suggestions


  - **Property 7: Card Suggestion Validity**
  - **Validates: Requirements 4.2, 4.3**

- [x] 5. Enhance Execution Engine with real code execution









  - Update `services/geminiService.ts` to separate code generation from execution
  - Create `services/executionEngine.ts` for code execution logic
  - Implement code validation before execution
  - Add execution timeout and resource limit handling
  - Capture real output, errors, and performance metrics
  - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5_


- [x] 6. Implement Feedback Loop Service





  - Create `services/feedbackLoop.ts` with FeedbackAnalysis interface
  - Implement `analyzeSolution()` to compare results against challenge objectives
  - Add error analysis and suggestion generation using Gemini
  - Implement `provideHint()` for stuck users
  - Add encouraging feedback generation with educational tone
  - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5_

- [x] 6.1 Write property test for Feedback Loop








  - **Property 5: Feedback Relevance**
  - **Validates: Requirements 3.2, 3.3, 3.4**


- [x] 7. Implement Progress Tracker




  - Create `services/progressTracker.ts` with UserProgress interface
  - Implement local storage persistence for user progress
  - Add challenge completion tracking
  - Implement performance metrics calculation (success rate, average attempts)
  - Add card unlocking logic based on progress
  - Handle storage quota and data corruption gracefully
  - _Requirements: 4.4_

- [x] 7.1 Write property test for progressive difficulty


  - **Property 6: Progressive Difficulty**
  - **Validates: Requirements 1.3, 4.4**

- [x] 8. Update App.tsx with subject selection and dynamic challenge flow





  - Add subject state management (currentSubject, availableSubjects, showSubjectModal)
  - Implement subject selection modal after level selection
  - Add subject generation on level selection using Subject Generator
  - Add custom subject input option in modal
  - Update challenge request to include selected subject
  - Update deck building to use subject-specific dynamic card library
  - Add challenge completion detection and new challenge generation

  - Display challenge description and objectives in UI
  - _Requirements: 1.1, 1.2, 1.3, 8.1, 8.2, 8.4, 8.5, 9.1_

- [x] 9. Enhance UI components for dynamic features



  - Create SubjectModal component for subject selection with 6 options + custom input
  - Add SubjectDisplay component below Library showing current subject with icon
  - Update Terminal.tsx to show execution metrics (time, memory)
  - Add ChallengePanel component to display challenge info
  - Update PunchCard.tsx to show card highlighting for hints
  - Add ProgressDisplay component for user stats
  - Implement visual feedback for challenge completion
  - Add "Change Subject" button in SubjectDisplay
  - _Requirements: 2.5, 3.4, 4.3, 8.5, 9.1_

- [x] 10. Implement error handling and recovery





  - Create `utils/errorHandler.ts` with centralized error handling
  - Add retry logic with exponential backoff for API failures
  - Implement graceful degradation when services are unavailable
  - Add user-friendly error messages throughout the app
  - Handle edge cases (empty deck, invalid cards, API timeouts, invalid subjects)
  - _Requirements: 2.4, 10.3_

- [x] 10.1 Write property test for error recovery


  - **Property 11: Error Recovery**
  - **Validates: Requirements 10.3**

- [x] 11. Checkpoint - Ensure all tests pass




  - Ensure all tests pass, ask the user if questions arise.

- [x] 12. Create Kiro steering documents





  - Create `.kiro/steering/ai-behavior.md` with AI behavior guidelines
  - Create `.kiro/steering/card-patterns.md` with card design patterns
  - Create `.kiro/steering/subject-generation.md` with subject generation guidelines
  - Add educational tone guidelines for feedback generation
  - Document challenge generation best practices
  - Add subject diversity and appropriateness guidelines
  - _Requirements: 7.1, 7.2, 7.3, 7.4, 8.2, 9.4_

- [x] 13. Set up Kiro agent hooks





  - Create `.kiro/hooks/test-on-save.json` for automatic test execution
  - Create `.kiro/hooks/lint-on-save.json` for code quality checks
  - Configure file patterns for hook triggers
  - Test hooks with sample file modifications
  - _Requirements: 6.1, 6.2, 6.3, 6.4_

- [x] 14. Configure MCP for code execution



  - Create `.kiro/settings/mcp.json` with code executor configuration
  - Update Execution Engine to use MCP code execution tool
  - Implement fallback to simulated execution if MCP unavailable
  - Test MCP integration with sample code execution
  - Add error handling for MCP service failures
  - _Requirements: 10.1, 10.2, 10.3, 10.4_

- [x] 15. Add state persistence and session management





  - Implement save/load for user progress in Progress Tracker
  - Add session restoration on app reload including selected subject
  - Handle storage quota exceeded scenarios
  - Implement progress reset functionality
  - Add export/import progress feature for backup
  - _Requirements: 4.4, 8.4_

- [x] 16. Optimize performance and user experience





  - Add loading states for all async operations (subject generation, challenge generation)
  - Implement request debouncing for card suggestions
  - Cache generated subjects and challenges to reduce API calls
  - Optimize React re-renders with React.memo
  - Add smooth transitions and animations for subject modal
  - _Requirements: 1.1, 2.1, 3.1, 8.1_

- [x] 17. Write integration tests for complete user flows





  - Test full flow: select level → choose subject → receive challenge → build deck → execute → feedback
  - Test custom subject creation flow
  - Test subject switching mid-session
  - Test challenge progression and difficulty adaptation
  - Test error scenarios and recovery
  - Test state persistence across page reloads including subject
  - _Requirements: 5.3, 8.1, 8.4, 9.1_

- [x] 18. Final Checkpoint - Ensure all tests pass




  - Ensure all tests pass

- [x] 19. Create documentation and demo content





  - Update README.md with new features and setup instructions
  - Create HACKATHON.md documenting Kiro feature usage
  - Add inline code comments for complex logic
  - Document how specs, hooks, steering, and MCP were used
  - Highlight AI-generated subject feature as key innovation
  - _Requirements: 5.1, 5.4, 8.1_
