---
inclusion: fileMatch
fileMatchPattern: '**/cardLibraryManager.ts'
---

# Card Design Patterns for PunchCard.AI

## Overview

This document defines the patterns and standards for creating dynamic card libraries in PunchCard.AI. Cards are the building blocks of student programs, and their design directly impacts learning effectiveness and user experience.

## Card Structure

### Required Fields

Every card MUST include:

```typescript
{
  id: string;           // Unique identifier (kebab-case)
  type: CardCategory;   // Category classification
  title: string;        // Display name (2-4 words max)
  icon: string;         // Visual representation (emoji preferred)
  description: string;  // Brief explanation (under 60 characters)
  complexity: number;   // Difficulty rating (1-5)
}
```

### Card Categories

#### INPUT
Cards that bring data into the program or initialize values.

**Examples:**
- 📥 Read File - "Load data from a file"
- ⌨️ Get Input - "Ask user for information"
- 🎲 Random Number - "Generate a random value"
- 📊 Load Dataset - "Import data for analysis"

**Design Guidelines:**
- Focus on data acquisition
- Clear about what type of data is obtained
- Specify source (user, file, system, random)

#### PROCESS
Cards that transform, manipulate, or analyze data.

**Examples:**
- 🔄 Sort List - "Arrange items in order"
- ➕ Add Numbers - "Calculate sum of values"
- 🔍 Find Pattern - "Search for matching items"
- 🧮 Calculate Average - "Find mean of numbers"
- 🎨 Apply Filter - "Transform image or data"

**Design Guidelines:**
- Describe the transformation clearly
- Indicate input and output types
- Use action verbs (sort, filter, calculate, transform)

#### OUTPUT
Cards that display results or save data.

**Examples:**
- 📺 Display Result - "Show output to user"
- 💾 Save File - "Write data to storage"
- 📊 Draw Chart - "Visualize data graphically"
- 🖨️ Print Message - "Output text to console"

**Design Guidelines:**
- Specify output destination
- Clear about what gets displayed/saved
- Indicate format when relevant

#### CONTROL
Cards that manage program flow and logic.

**Examples:**
- 🔁 Repeat Loop - "Do something multiple times"
- ❓ If Condition - "Make a decision"
- 🔀 Choose Path - "Branch based on value"
- ⏸️ Wait Delay - "Pause for a moment"
- 🛑 Stop When - "End loop on condition"

**Design Guidelines:**
- Explain the control mechanism
- Indicate when/why flow changes
- Use familiar logic terms

#### DATA
Cards that create or manage data structures.

**Examples:**
- 📋 Create List - "Make a new collection"
- 📦 Store Variable - "Save a value"
- 🗂️ Make Dictionary - "Create key-value pairs"
- 🔢 Number Value - "Set a numeric value"
- 📝 Text Value - "Set a text string"

**Design Guidelines:**
- Specify data structure type
- Indicate capacity or constraints
- Clear about initialization

#### AI
Cards specific to AI/ML operations (University level primarily).

**Examples:**
- 🧠 Neural Layer - "Add network layer"
- 📈 Train Model - "Learn from data"
- 🎯 Predict Output - "Make prediction"
- 🔬 Evaluate Model - "Test accuracy"
- 🎛️ Set Parameters - "Configure learning"

**Design Guidelines:**
- Use accessible AI terminology
- Explain purpose in simple terms
- Indicate what the operation does

## Card Complexity Ratings

### Level 1 (Beginner)
- Single, straightforward operation
- No parameters or simple defaults
- Immediate, visible effect
- Examples: Print Message, Add Two Numbers

### Level 2 (Basic)
- Simple operation with one parameter
- Clear input/output relationship
- Common programming concept
- Examples: Repeat N Times, Store Variable

### Level 3 (Intermediate)
- Multiple parameters or options
- Requires understanding of concept
- May involve data structures
- Examples: Sort List, Filter Items

### Level 4 (Advanced)
- Complex operation or algorithm
- Multiple inputs and considerations
- Requires planning and strategy
- Examples: Search Algorithm, Parse Data

### Level 5 (Expert)
- Sophisticated operation
- Multiple interdependencies
- Advanced programming concepts
- Examples: Train Neural Network, Optimize Algorithm

## Subject-Specific Card Theming

Cards should be themed to match the selected subject while maintaining their core functionality.

### Robotics Subject
```
Standard: "Move Forward"
Themed: "🤖 Drive Forward - Move robot ahead"

Standard: "Turn"
Themed: "🔄 Rotate Robot - Change direction"

Standard: "Repeat Loop"
Themed: "🔁 Repeat Action - Do command multiple times"
```

### Music Subject
```
Standard: "Process Data"
Themed: "🎵 Adjust Tempo - Change music speed"

Standard: "Filter Items"
Themed: "🎼 Filter Notes - Select specific pitches"

Standard: "Create List"
Themed: "🎹 Create Melody - Build note sequence"
```

### Data Analysis Subject
```
Standard: "Sort List"
Themed: "📊 Sort Dataset - Arrange data in order"

Standard: "Calculate Average"
Themed: "📈 Find Mean - Calculate average value"

Standard: "Display Result"
Themed: "📉 Show Chart - Visualize data"
```

### Art & Drawing Subject
```
Standard: "Repeat Loop"
Themed: "🎨 Repeat Pattern - Draw multiple times"

Standard: "Process Data"
Themed: "🖌️ Apply Effect - Transform image"

Standard: "Create List"
Themed: "🎭 Create Palette - Build color list"
```

## Card Library Composition

### Required Cards (30-40% of library)
Cards essential for solving the challenge. Students need these to complete objectives.

**Characteristics:**
- Directly address challenge requirements
- Core operations for the problem domain
- Fundamental building blocks
- Complexity appropriate to level

**Example for "Sort Numbers" Challenge:**
- Read Input
- Sort List
- Display Result

### Optional Cards (40-50% of library)
Cards that enhance solutions or provide alternative approaches.

**Characteristics:**
- Support different solution strategies
- Add functionality beyond minimum requirements
- Enable creativity and exploration
- Slightly varied complexity

**Example for "Sort Numbers" Challenge:**
- Reverse Order
- Find Maximum
- Count Items
- Filter Values

### Advanced Cards (10-20% of library)
Cards for students who want extra challenge or optimization.

**Characteristics:**
- Higher complexity rating
- Enable sophisticated solutions
- Introduce advanced concepts
- Optional for completion

**Example for "Sort Numbers" Challenge:**
- Custom Sort Function
- Optimize Algorithm
- Parallel Processing
- Performance Metrics

## Card Naming Conventions

### Title Guidelines

**DO:**
- Use 2-4 words maximum
- Start with action verb when possible
- Be specific and descriptive
- Use familiar terminology
- Match reading level of audience

**DON'T:**
- Use technical jargon unnecessarily
- Create ambiguous names
- Make titles too long
- Use abbreviations without context

### Good Examples
- ✅ "Sort List" (clear, concise)
- ✅ "Find Pattern" (action-oriented)
- ✅ "Draw Circle" (specific)
- ✅ "Train Model" (accessible AI term)

### Poor Examples
- ❌ "Implement Quicksort Algorithm" (too technical, too long)
- ❌ "Do Thing" (vague)
- ❌ "Proc Data" (unclear abbreviation)
- ❌ "Execute" (ambiguous)

## Icon Selection

### Emoji Guidelines

**Preferred Icons:**
- Use standard emoji for maximum compatibility
- Choose icons that clearly represent the operation
- Maintain consistent icon themes within categories
- Consider color-blind accessibility

**Category Icon Patterns:**
- INPUT: 📥 📊 ⌨️ 🎲 📁
- PROCESS: 🔄 ➕ 🔍 🧮 ⚙️
- OUTPUT: 📺 💾 📊 🖨️ 📢
- CONTROL: 🔁 ❓ 🔀 ⏸️ 🛑
- DATA: 📋 📦 🗂️ 🔢 📝
- AI: 🧠 📈 🎯 🔬 🎛️

**Avoid:**
- Obscure or ambiguous emoji
- Emoji with multiple interpretations
- Overly complex emoji combinations
- Platform-specific emoji

## Description Writing

### Best Practices

1. **Be Concise**: Under 60 characters ideal, 80 maximum
2. **Be Clear**: Explain what the card does, not how
3. **Be Helpful**: Provide context for when to use it
4. **Be Consistent**: Use similar phrasing for similar operations

### Description Templates

**INPUT Cards:**
- "Load [data type] from [source]"
- "Get [information] from [location]"
- "Generate [type] [data]"

**PROCESS Cards:**
- "[Action] [data type] [method]"
- "Transform [input] to [output]"
- "Calculate [result] from [data]"

**OUTPUT Cards:**
- "Display [data] as [format]"
- "Save [data] to [destination]"
- "Show [result] to [audience]"

**CONTROL Cards:**
- "[Action] [count/condition]"
- "Repeat [operation] [criteria]"
- "Branch based on [condition]"

**DATA Cards:**
- "Create [structure] for [purpose]"
- "Store [data type] as [name]"
- "Initialize [structure]"

**AI Cards:**
- "[Action] [model/data] [purpose]"
- "Configure [component] for [task]"
- "Evaluate [metric] of [model]"

## Card Relationships and Suggestions

### Complementary Pairs

Cards that work well together:
- Read File → Process Data → Save File
- Create List → Add Items → Sort List
- Get Input → Validate Data → Display Result
- Train Model → Evaluate Model → Predict Output

### Progression Sequences

Cards that build on each other:
1. Basic: Print Message
2. Intermediate: Print Variable
3. Advanced: Format Output
4. Expert: Custom Formatter

### Contextual Suggestions

When suggesting cards, consider:
- What's already in the deck
- What the challenge requires
- What would logically come next
- What would enable new approaches

## Level-Specific Guidelines

### Elementary (Ages 6-11)
- **Complexity**: Primarily 1-2, occasional 3
- **Vocabulary**: Simple, everyday words
- **Icons**: Familiar, concrete objects
- **Descriptions**: Very short, action-focused
- **Count**: 8-12 cards total

### Middle School (Ages 11-14)
- **Complexity**: Mix of 2-3, some 4
- **Vocabulary**: Introduce technical terms gradually
- **Icons**: Mix of concrete and abstract
- **Descriptions**: Brief but informative
- **Count**: 12-18 cards total

### High School (Ages 14-18)
- **Complexity**: Mix of 3-4, some 5
- **Vocabulary**: Standard programming terminology
- **Icons**: Abstract concepts acceptable
- **Descriptions**: Technical but accessible
- **Count**: 15-25 cards total

### University (Ages 18+)
- **Complexity**: Full range 2-5
- **Vocabulary**: Professional terminology
- **Icons**: Domain-specific symbols
- **Descriptions**: Precise technical language
- **Count**: 20-30 cards total

## Quality Checklist

Before finalizing a card library:

- [ ] All required cards are present for challenge completion
- [ ] Card complexity matches educational level
- [ ] Icons are clear and consistent
- [ ] Descriptions are concise and helpful
- [ ] Cards are themed to match subject
- [ ] Mix of required, optional, and advanced cards
- [ ] No duplicate or redundant cards
- [ ] Card titles are unique and descriptive
- [ ] Complexity ratings are accurate
- [ ] Categories are correctly assigned

## Anti-Patterns to Avoid

### Over-Specification
❌ "Sort List Using Quicksort Algorithm with O(n log n) Complexity"
✅ "Sort List - Arrange items in order"

### Under-Specification
❌ "Process"
✅ "Filter Items - Select matching values"

### Inconsistent Theming
❌ Mixing robot-themed and cooking-themed cards in same library
✅ Consistent theme throughout library

### Complexity Mismatch
❌ Level 5 cards in Elementary library
✅ Appropriate complexity for target level

### Poor Icon Choices
❌ Using 🦄 for "Sort Algorithm"
✅ Using 🔄 for "Sort Algorithm"

## Examples of Well-Designed Card Libraries

### Elementary: "Help the Robot Clean Up"

**Required Cards (Complexity 1-2):**
- 🤖 Move Forward - "Go one step ahead"
- 🔄 Turn Right - "Face a new direction"
- 🧹 Pick Up Toy - "Grab an item"
- 📦 Put in Box - "Place item in container"

**Optional Cards (Complexity 2):**
- 🔁 Repeat 3 Times - "Do action three times"
- 👀 Look Around - "Check surroundings"
- 🎵 Play Sound - "Make a beep"

**Advanced Cards (Complexity 3):**
- 🔁 Repeat Until Done - "Keep going until finished"
- ❓ If Toy Found - "Check if item is there"

### University: "Train Image Classifier"

**Required Cards (Complexity 3-4):**
- 📊 Load Dataset - "Import training images"
- 🧠 Add Conv Layer - "Add convolutional layer"
- 📈 Train Model - "Learn from data"
- 🎯 Evaluate Accuracy - "Test performance"

**Optional Cards (Complexity 4):**
- 🎛️ Set Learning Rate - "Configure training speed"
- 📉 Plot Loss Curve - "Visualize training progress"
- 🔄 Data Augmentation - "Expand training set"

**Advanced Cards (Complexity 5):**
- ⚡ Transfer Learning - "Use pre-trained model"
- 🎨 Visualize Features - "Show learned patterns"
- ⚙️ Hyperparameter Tuning - "Optimize configuration"

## Maintenance and Evolution

Card patterns should be reviewed and updated based on:
- Student engagement and success rates
- Feedback from educators
- Emerging programming concepts
- Platform capabilities
- Educational research

When adding new card types, ensure they:
- Fill a genuine educational need
- Follow established patterns
- Integrate with existing cards
- Maintain consistency with guidelines
