---
inclusion: fileMatch
fileMatchPattern: '**/subjectGenerator.ts'
---

# Subject Generation Guidelines for PunchCard.AI

## Overview

Subject generation is a core feature that personalizes the learning experience by allowing students to explore programming through topics they find engaging. This document defines standards for creating diverse, appropriate, and educational subject themes.

## Subject Generation Principles

### 1. Diversity and Variety

Every set of generated subjects MUST:
- Cover different domains (STEM, arts, games, real-world applications)
- Avoid thematic overlap or redundancy
- Include both concrete and abstract concepts
- Balance familiar and novel topics
- Represent diverse interests and backgrounds

### 2. Educational Appropriateness

All subjects MUST:
- Be age-appropriate for the selected educational level
- Have clear learning objectives
- Support programming concept development
- Avoid controversial or sensitive topics
- Promote positive values and interests

### 3. Engagement and Relevance

Subjects SHOULD:
- Connect to current student interests
- Use relatable contexts and scenarios
- Inspire curiosity and exploration
- Feel authentic and purposeful
- Enable creative expression

## Subject Structure

### Required Fields

```typescript
{
  id: string;              // Unique identifier (kebab-case)
  name: string;            // Display name (2-4 words)
  icon: string;            // Visual representation (emoji)
  description: string;     // Brief explanation (1-2 sentences)
  level: LevelType;        // Educational level
  category: SubjectCategory; // Domain classification
  keywords: string[];      // Related concepts (5-10 terms)
  isCustom: boolean;       // User-created flag
}
```

### Subject Categories

#### Robotics
Physical or virtual robot control and automation.

**Keywords:** movement, sensors, commands, navigation, automation, control, motors, actions

**Examples:**
- Elementary: "Robot Adventures" - Control a friendly robot
- Middle School: "Mars Rover Mission" - Program a space explorer
- High School: "Warehouse Automation" - Design robot workflows
- University: "Autonomous Navigation" - Implement pathfinding algorithms

#### Art
Creative expression through code, visual design, and digital art.

**Keywords:** drawing, colors, patterns, shapes, design, creativity, animation, graphics

**Examples:**
- Elementary: "Digital Painting" - Create colorful art
- Middle School: "Generative Art" - Make algorithmic designs
- High School: "Animation Studio" - Build moving graphics
- University: "Procedural Generation" - Create algorithmic art systems

#### Science
Scientific concepts, experiments, and data analysis.

**Keywords:** experiments, data, analysis, hypothesis, measurement, observation, research, discovery

**Examples:**
- Elementary: "Weather Watcher" - Track temperature and rain
- Middle School: "Chemistry Lab" - Simulate reactions
- High School: "Physics Simulator" - Model motion and forces
- University: "Bioinformatics" - Analyze genetic sequences

#### Games
Game mechanics, logic, and interactive entertainment.

**Keywords:** gameplay, rules, scoring, levels, challenges, strategy, competition, fun

**Examples:**
- Elementary: "Treasure Hunt" - Create a simple adventure
- Middle School: "Puzzle Master" - Design logic puzzles
- High School: "Game Engine" - Build game mechanics
- University: "AI Game Agent" - Implement game-playing AI

#### Data
Data collection, analysis, visualization, and insights.

**Keywords:** statistics, charts, analysis, patterns, trends, visualization, datasets, insights

**Examples:**
- Elementary: "Pet Survey" - Count and display favorites
- Middle School: "Sports Statistics" - Analyze team performance
- High School: "Social Media Analytics" - Process user data
- University: "Big Data Pipeline" - Build data processing systems

#### Web
Web technologies, internet applications, and online services.

**Keywords:** websites, apps, internet, servers, APIs, requests, responses, connectivity

**Examples:**
- Elementary: "My First Webpage" - Create simple HTML
- Middle School: "Weather App" - Fetch and display data
- High School: "Social Network" - Build user interactions
- University: "REST API Service" - Design backend systems

#### AI
Artificial intelligence, machine learning, and intelligent systems.

**Keywords:** learning, prediction, models, training, neural networks, intelligence, automation, patterns

**Examples:**
- Elementary: "Smart Helper" - Teach a simple AI
- Middle School: "Recommendation System" - Suggest items
- High School: "Image Recognition" - Classify pictures
- University: "Deep Learning" - Build neural networks

#### Custom
User-defined subjects based on personal interests.

**Keywords:** [User-provided or generated based on input]

**Examples:**
- "Cooking Recipes" - Program recipe instructions
- "Music Composition" - Create algorithmic music
- "Space Exploration" - Simulate orbital mechanics
- "Fashion Design" - Generate outfit combinations

## Subject Generation by Level

### Elementary (Ages 6-11)

**Characteristics:**
- Concrete, tangible concepts
- Familiar everyday contexts
- Simple, clear objectives
- Playful and fun themes
- Visual and interactive

**Subject Examples:**
1. 🤖 Robot Commands - "Tell a robot what to do"
2. 🎨 Drawing & Art - "Create colorful pictures with code"
3. 🎵 Music & Sounds - "Make fun songs and noises"
4. ⚽ Sports & Games - "Play and score with programs"
5. 🍪 Cooking Recipes - "Follow steps to make treats"
6. 🌱 Garden & Nature - "Grow plants and watch animals"

**Keyword Themes:**
- Actions: move, draw, play, make, grow
- Objects: robot, colors, sounds, ball, food
- Concepts: steps, order, patterns, counting

### Middle School (Ages 11-14)

**Characteristics:**
- Mix of concrete and abstract
- Real-world applications
- Problem-solving focus
- Social and collaborative themes
- Introduction to data and logic

**Subject Examples:**
1. 🧩 Algorithm Puzzles - "Solve problems with clever logic"
2. 📊 Data & Statistics - "Analyze numbers and find patterns"
3. 🎮 Game Logic - "Design rules and gameplay"
4. 🗺️ Geography & Maps - "Navigate and explore locations"
5. 🔬 Science Experiments - "Test ideas with code"
6. 💰 Money & Math - "Calculate budgets and savings"

**Keyword Themes:**
- Processes: analyze, solve, design, calculate, test
- Concepts: logic, patterns, rules, data, systems
- Applications: games, maps, experiments, money

### High School (Ages 14-18)

**Characteristics:**
- Abstract thinking and systems
- Professional applications
- Technical depth
- Real-world impact
- Career-oriented themes

**Subject Examples:**
1. 🐍 Python Scripting - "Automate tasks with code"
2. 📈 Data Analysis - "Extract insights from datasets"
3. 🌐 Web Development - "Build websites and apps"
4. 🤖 Automation & Bots - "Create smart assistants"
5. 🧠 Problem Solving - "Tackle complex challenges"
6. 📱 App Development - "Design mobile applications"

**Keyword Themes:**
- Technologies: Python, web, APIs, databases, frameworks
- Skills: automation, analysis, development, optimization
- Domains: business, science, social media, productivity

### University (Ages 18+)

**Characteristics:**
- Advanced technical concepts
- Research and innovation
- Specialized domains
- Industry-relevant skills
- Cutting-edge technologies

**Subject Examples:**
1. 🧠 Neural Networks - "Build deep learning models"
2. 📊 Machine Learning - "Train predictive algorithms"
3. 👁️ Computer Vision - "Process and understand images"
4. 💬 Natural Language - "Analyze and generate text"
5. 🎮 Reinforcement Learning - "Create learning agents"
6. 🔬 Data Science - "Extract knowledge from data"

**Keyword Themes:**
- AI/ML: neural networks, training, models, algorithms
- Techniques: classification, regression, clustering, optimization
- Applications: vision, language, robotics, prediction

## Subject Diversity Requirements

### Keyword Uniqueness

When generating a set of 6 subjects:
- No two subjects should share more than 2 primary keywords
- Each subject should have 5-10 unique keywords
- Keywords should span different conceptual domains
- Avoid synonyms that create false diversity

**Example - Good Diversity:**
```
Subject 1: Robot Commands
Keywords: movement, sensors, commands, navigation, motors

Subject 2: Data Analysis  
Keywords: statistics, charts, patterns, visualization, insights

Subject 3: Music Composition
Keywords: notes, rhythm, melody, harmony, instruments
```

**Example - Poor Diversity:**
```
Subject 1: Robot Control
Keywords: robot, movement, commands, automation, control

Subject 2: Robot Navigation
Keywords: robot, navigation, pathfinding, movement, sensors
// Too much overlap with Subject 1!
```

### Domain Balance

In a set of 6 subjects, aim for:
- At least 4 different categories
- No more than 2 subjects from the same category
- Mix of technical and creative domains
- Balance of abstract and concrete concepts

### Interest Representation

Consider diverse student interests:
- STEM enthusiasts
- Creative and artistic students
- Sports and games fans
- Social and collaborative learners
- Practical and applied thinkers
- Theoretical and abstract thinkers

## Custom Subject Validation

### Appropriateness Checks

Custom subjects MUST be validated for:

1. **Age Appropriateness**
   - Content suitable for educational level
   - Complexity matches student capability
   - Language and themes are appropriate

2. **Educational Value**
   - Can support programming concept learning
   - Has clear learning objectives
   - Enables skill development

3. **Safety and Ethics**
   - No harmful or dangerous content
   - No inappropriate or offensive themes
   - Respects privacy and security

4. **Feasibility**
   - Can be implemented with available tools
   - Scope is reasonable for the platform
   - Has clear programming applications

### Validation Process

```typescript
async function validateCustomSubject(
  input: string, 
  level: LevelType
): Promise<ValidationResult> {
  
  // 1. Check for inappropriate content
  if (containsInappropriateContent(input)) {
    return {
      valid: false,
      reason: "This topic isn't appropriate for learning. Try something educational!",
      suggestions: getSafeAlternatives(input, level)
    };
  }
  
  // 2. Check educational value
  if (!hasEducationalValue(input)) {
    return {
      valid: false,
      reason: "Let's choose something that helps you learn programming!",
      suggestions: getEducationalAlternatives(input, level)
    };
  }
  
  // 3. Check feasibility
  if (!isProgrammingRelated(input)) {
    return {
      valid: false,
      reason: "That's interesting, but let's pick something we can program!",
      suggestions: getProgrammableAlternatives(input, level)
    };
  }
  
  return { valid: true };
}
```

### Rejection Handling

When rejecting a custom subject:
- Be encouraging and supportive
- Explain why it's not suitable (without being judgmental)
- Provide 2-3 alternative suggestions
- Guide toward appropriate choices

**Example Responses:**

**Inappropriate Content:**
"That topic isn't quite right for our learning environment. How about exploring [Alternative 1], [Alternative 2], or [Alternative 3] instead? These would be great for learning programming!"

**Lacks Educational Value:**
"That's an interesting idea! To help you learn programming better, let's try something like [Alternative 1] or [Alternative 2] where we can practice more coding concepts."

**Not Feasible:**
"That's creative thinking! For our programming environment, let's choose something we can build with code, like [Alternative 1] or [Alternative 2]."

## Subject-Challenge Alignment

### Ensuring Alignment

Challenges generated for a subject MUST:
- Reference subject keywords in description
- Use subject-appropriate context and examples
- Apply programming concepts to subject domain
- Maintain thematic consistency

**Example - Robotics Subject:**
```
Challenge: "Navigate the Obstacle Course"
Description: "Program your robot to move through a maze, avoiding walls and reaching the goal."
Objectives:
  - Use movement commands to navigate
  - Detect obstacles with sensors
  - Reach the target location
Keywords Used: robot, movement, commands, navigation, sensors
```

**Example - Music Subject:**
```
Challenge: "Compose a Melody"
Description: "Create a musical sequence by arranging notes in a pleasing pattern."
Objectives:
  - Select notes from a scale
  - Arrange them in sequence
  - Play the resulting melody
Keywords Used: notes, melody, sequence, pattern, music
```

### Alignment Validation

Before generating a challenge, verify:
- [ ] Challenge description mentions subject theme
- [ ] Objectives relate to subject keywords
- [ ] Context is appropriate for subject
- [ ] Examples use subject-specific terminology
- [ ] Cards are themed to match subject

## Subject Icon Selection

### Icon Guidelines

**Choose icons that:**
- Clearly represent the subject theme
- Are recognizable and familiar
- Work well at small sizes
- Are culturally appropriate
- Match the tone (playful for elementary, professional for university)

### Category Icon Recommendations

**Robotics:** 🤖 🦾 🚗 🛸 ⚙️
**Art:** 🎨 🖌️ 🎭 🖼️ ✨
**Science:** 🔬 🧪 🌡️ 🔭 🧬
**Games:** 🎮 🎯 🎲 🏆 👾
**Data:** 📊 📈 📉 💹 🗂️
**Web:** 🌐 💻 📱 🔗 ☁️
**AI:** 🧠 🤖 🎯 📈 ⚡
**Custom:** ✨ 🎨 💡 🌟 🎪

### Icon Anti-Patterns

**Avoid:**
- Ambiguous emoji (🔵 for "Data Analysis")
- Overly complex emoji combinations
- Emoji with negative connotations
- Platform-specific or rare emoji

## Subject Description Writing

### Description Formula

```
[Action/Activity] + [Context/Domain] + [Learning Benefit]
```

**Examples:**

**Elementary:**
- "Control a friendly robot" (Action + Context)
- "Create colorful pictures with code" (Action + Context + Benefit)
- "Make fun songs and noises" (Action + Context)

**Middle School:**
- "Analyze numbers and find patterns" (Action + Benefit)
- "Design rules and gameplay" (Action + Context)
- "Test ideas with code" (Action + Benefit)

**High School:**
- "Automate tasks with Python" (Action + Context)
- "Extract insights from datasets" (Action + Benefit)
- "Build websites and apps" (Action + Context)

**University:**
- "Build deep learning models" (Action + Context)
- "Process and understand images" (Action + Benefit)
- "Train predictive algorithms" (Action + Context)

### Description Best Practices

**DO:**
- Keep it under 50 characters
- Use active, engaging language
- Focus on what students will do
- Make it sound exciting and achievable

**DON'T:**
- Use technical jargon unnecessarily
- Make it sound boring or difficult
- Be vague or generic
- Overpromise capabilities

## Quality Assurance Checklist

Before finalizing a subject set:

### Diversity Check
- [ ] All 6 subjects are from different themes
- [ ] No significant keyword overlap between subjects
- [ ] Mix of technical and creative domains
- [ ] Variety of concrete and abstract concepts

### Appropriateness Check
- [ ] All subjects are age-appropriate
- [ ] Content is educational and safe
- [ ] Themes are positive and constructive
- [ ] No controversial or sensitive topics

### Quality Check
- [ ] All icons are clear and appropriate
- [ ] Descriptions are concise and engaging
- [ ] Keywords are relevant and diverse
- [ ] Names are unique and descriptive

### Feasibility Check
- [ ] Each subject can generate meaningful challenges
- [ ] Card libraries can be created for each subject
- [ ] Programming concepts can be taught through each subject
- [ ] Subjects are implementable within platform constraints

## Examples of Well-Generated Subject Sets

### Elementary Level Set

1. 🤖 **Robot Adventures** - "Control a friendly robot explorer"
   - Keywords: movement, commands, navigation, sensors, actions
   - Category: Robotics

2. 🎨 **Digital Art Studio** - "Create colorful pictures with code"
   - Keywords: drawing, colors, shapes, patterns, creativity
   - Category: Art

3. 🎵 **Music Maker** - "Compose fun songs and sounds"
   - Keywords: notes, rhythm, sounds, melody, instruments
   - Category: Art

4. 🌱 **Garden Simulator** - "Grow plants and watch them bloom"
   - Keywords: growth, nature, care, observation, time
   - Category: Science

5. 🎮 **Treasure Hunt** - "Find hidden treasures with clues"
   - Keywords: search, discovery, puzzles, adventure, goals
   - Category: Games

6. 📊 **Pet Survey** - "Count favorite animals and pets"
   - Keywords: counting, favorites, charts, comparison, data
   - Category: Data

**Analysis:** Diverse categories, no keyword overlap, age-appropriate themes, clear learning paths.

### University Level Set

1. 🧠 **Neural Networks** - "Build deep learning architectures"
   - Keywords: layers, training, backpropagation, optimization, gradients
   - Category: AI

2. 👁️ **Computer Vision** - "Process and classify images"
   - Keywords: images, convolution, detection, recognition, pixels
   - Category: AI

3. 🌐 **Distributed Systems** - "Design scalable architectures"
   - Keywords: servers, scaling, consistency, replication, protocols
   - Category: Web

4. 📊 **Data Engineering** - "Build robust data pipelines"
   - Keywords: ETL, streaming, warehousing, processing, infrastructure
   - Category: Data

5. 🔐 **Cryptography** - "Implement secure algorithms"
   - Keywords: encryption, hashing, keys, security, protocols
   - Category: Science

6. 🎮 **Game AI** - "Create intelligent game agents"
   - Keywords: agents, strategy, search, decision-making, opponents
   - Category: Games

**Analysis:** Advanced technical depth, diverse specializations, minimal overlap, career-relevant.

## Continuous Improvement

Subject generation should evolve based on:
- Student engagement metrics (which subjects are chosen most)
- Completion rates by subject
- Feedback from educators and students
- Emerging trends in education and technology
- Cultural relevance and current events
- Platform capabilities and limitations

## Error Handling

### Generation Failures

If subject generation fails:
1. Retry with adjusted parameters
2. Fall back to curated default subjects
3. Log the failure for analysis
4. Provide user-friendly error message

### Invalid Custom Subjects

If validation fails:
1. Explain why clearly and kindly
2. Provide 2-3 specific alternatives
3. Encourage trying again
4. Never shame or discourage the student

## Conclusion

Effective subject generation creates personalized, engaging learning experiences that motivate students to explore programming through their interests. By following these guidelines, we ensure subjects are diverse, appropriate, educational, and inspiring.
