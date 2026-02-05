# Design Document: What If Engine

## Overview

The What If Engine is a sophisticated counterfactual reasoning platform that helps users explore alternative life paths by changing single historical variables while maintaining all other conditions constant. The system combines advanced AI reasoning with intuitive visualization to provide transparent, evidence-based insights into how different decisions might have led to different outcomes.

The platform serves as a personal growth tool, helping users understand decision patterns, appreciate the value of difficult experiences, and generate actionable insights for future choices. By grounding counterfactual analysis in uploaded evidence and maintaining strict plausibility controls, the system ensures credible, personalized scenarios rather than fantasy outcomes.

## Architecture

The What If Engine follows a modern web application architecture with clear separation between frontend presentation, backend processing, and AI reasoning services.

```mermaid
graph TB
    subgraph "Frontend Layer"
        UI[React UI Components]
        VIZ[Visualization Engine]
        UPLOAD[File Upload Handler]
    end
    
    subgraph "Backend Layer"
        API[Node.js API Server]
        AUTH[Firebase Authentication]
        PAYMENT[Stripe Payment Service]
        STORAGE[Firebase Storage]
        CACHE[Redis Cache]
    end
    
    subgraph "AI Processing Layer"
        GEMINI[Gemini 3 API]
        MULTIMODAL[Multimodal Processor]
        CAUSAL[Causal Reasoning Engine]
        PLAUSIBILITY[Plausibility Assessor]
    end
    
    subgraph "Data Layer"
        FIRESTORE[Firestore Database]
        BLOB[Firebase Storage Blobs]
        PATTERNS[Pattern Analysis DB]
    end
    
    UI --> API
    VIZ --> API
    UPLOAD --> API
    
    API --> AUTH
    API --> PAYMENT
    API --> STORAGE
    API --> CACHE
    API --> GEMINI
    
    GEMINI --> MULTIMODAL
    GEMINI --> CAUSAL
    GEMINI --> PLAUSIBILITY
    
    API --> FIRESTORE
    STORAGE --> BLOB
    API --> PATTERNS
```

### Key Architectural Principles

1. **Separation of Concerns**: Clear boundaries between UI, business logic, AI processing, and data storage
2. **Scalability**: Stateless API design with caching for performance optimization
3. **Reliability**: Graceful degradation when AI services are unavailable
4. **Security**: Encrypted storage of personal data with proper access controls
5. **Transparency**: All AI reasoning steps are logged and explainable

## Components and Interfaces

### Frontend Components

#### ScenarioInputComponent
Handles text-based input collection from users.

**Interface:**
```typescript
interface ScenarioInput {
  textDescription: string;
  decisionContext: {
    timeframe: string;
    lifeAreas: LifeDimension[];
    significance: 'low' | 'medium' | 'high';
  };
  additionalContext?: string;
}
```

#### TimelineVisualizationComponent
Renders interactive timeline visualizations with expandable causal nodes.

**Interface:**
```typescript
interface Timeline {
  id: string;
  title: string;
  plausibilityRating: PlausibilityLevel;
  turningPoints: TurningPoint[];
  causalChain: CausalNode[];
  rippleEffects: RippleEffect[];
}
```

#### RippleEffectVisualizationComponent
Displays multi-dimensional impact analysis using radar charts and timeline graphs.

**Interface:**
```typescript
interface RippleEffect {
  dimension: LifeDimension;
  beforeState: DimensionScore;
  afterState: DimensionScore;
  impactMagnitude: number;
  timeToImpact: number;
  confidence: number;
}
```

### Backend Services

#### AuthenticationService
Manages user registration, login, and account operations using Firebase Authentication.

**Interface:**
```typescript
interface AuthenticationService {
  registerWithEmail(email: string, password: string): Promise<User>;
  loginWithEmail(email: string, password: string): Promise<User>;
  loginWithGoogle(): Promise<User>;
  loginWithFacebook(): Promise<User>;
  sendEmailVerification(user: User): Promise<void>;
  deleteAccount(userId: string): Promise<void>;
  getCurrentUser(): Promise<User | null>;
}
```

#### PaymentService
Handles subscription management and payment processing through Stripe with Google Pay integration.

**Interface:**
```typescript
interface PaymentService {
  createSubscription(userId: string, priceId: string, paymentMethodId?: string): Promise<Subscription>;
  createSubscriptionWithGooglePay(userId: string, priceId: string, googlePayToken: string): Promise<Subscription>;
  cancelSubscription(subscriptionId: string): Promise<void>;
  updatePaymentMethod(subscriptionId: string, paymentMethodId: string): Promise<void>;
  handleWebhook(event: StripeEvent): Promise<void>;
  getSubscriptionStatus(userId: string): Promise<SubscriptionStatus>;
  processGooglePayPayment(amount: number, currency: string, googlePayToken: string): Promise<PaymentResult>;
}

interface SubscriptionStatus {
  tier: 'free' | 'access';
  status: 'active' | 'canceled' | 'past_due' | 'unpaid';
  currentPeriodEnd: Date;
  freeTrialsRemaining?: number;
}

interface PaymentResult {
  success: boolean;
  paymentIntentId?: string;
  error?: string;
}
```

#### CounterfactualReasoningService
Orchestrates the generation of alternative scenarios using Gemini 3.

**Interface:**
```typescript
interface CounterfactualRequest {
  userInput: ScenarioInput;
  userHistory: UserDecisionHistory;
}

interface CounterfactualResponse {
  scenarios: Timeline[];
  processingMetadata: {
    generationTime: number;
    confidenceScore: number;
  };
}
```

#### PlausibilityAssessmentService
Evaluates scenario realism and prevents fantasy outcomes.

**Interface:**
```typescript
interface PlausibilityAssessment {
  rating: 'highly_probable' | 'moderately_probable' | 'low_probability';
  score: number; // 0-100
  reasoningFactors: PlausibilityFactor[];
  constraints: LogicalConstraint[];
}
```

#### PatternAnalysisService
Identifies recurring decision patterns across user queries.

**Interface:**
```typescript
interface DecisionPattern {
  patternType: 'fear_driven' | 'avoidance' | 'risk_seeking' | 'perfectionist';
  frequency: number;
  contexts: string[];
  impact: PatternImpact;
  recommendations: string[];
}
```

### AI Processing Components

#### TextInputProcessor
Processes text inputs for scenario generation and context extraction.

**Capabilities:**
- Text analysis for decision context extraction
- Sentiment and emotional tone analysis
- Content validation and safety filtering
- Decision variable identification

#### CausalReasoningEngine
Generates step-by-step causal chains explaining how decisions lead to outcomes.

**Core Functions:**
- Identify decision variables and their potential ranges
- Model causal relationships between decisions and outcomes
- Generate plausible intermediate steps in causal chains
- Maintain logical consistency across timeline branches

#### ContextGroundingProcessor
Incorporates user-provided contextual information to refine scenario accuracy.

**Processing Pipeline:**
1. Additional context analysis and relevance scoring
2. Scenario adjustment based on provided constraints
3. Confidence scoring for context-supported claims
4. Historical consistency validation

## Data Models

### Core Entities

#### User
```typescript
interface User {
  id: string;
  email: string;
  displayName?: string;
  photoURL?: string;
  emailVerified: boolean;
  authProvider: 'email' | 'google' | 'facebook';
  subscriptionTier: 'free' | 'access';
  subscriptionStatus: 'active' | 'canceled' | 'past_due' | 'unpaid';
  stripeCustomerId?: string;
  freeTrialsRemaining: number;
  createdAt: Date;
  lastActiveAt: Date;
  preferences: UserPreferences;
}
```

#### Scenario
```typescript
interface Scenario {
  id: string;
  userId: string;
  originalDecision: string;
  additionalContext?: string;
  generatedTimelines: Timeline[];
  createdAt: Date;
  analysisMetadata: AnalysisMetadata;
}
```

#### Timeline
```typescript
interface Timeline {
  id: string;
  scenarioId: string;
  title: string;
  description: string;
  plausibilityRating: PlausibilityLevel;
  plausibilityScore: number;
  turningPoints: TurningPoint[];
  causalChain: CausalNode[];
  rippleEffects: RippleEffect[];
  growthAnalysis: GrowthAnalysis;
}
```

#### CausalNode
```typescript
interface CausalNode {
  id: string;
  timelineId: string;
  event: string;
  causes: string[];
  effects: string[];
  confidence: number;
  expandedExplanation?: string;
  contextSupport: ContextReference[];
}
```

#### EvidenceArtifact
```typescript
interface EvidenceArtifact {
  id: string;
  userId: string;
  type: 'photo' | 'document' | 'certificate' | 'note';
  filename: string;
  storageUrl: string;
  extractedContent: string;
  relevanceScore: number;
  uploadedAt: Date;
}
```

### Relationship Models

#### Subscription
```typescript
interface Subscription {
  id: string;
  userId: string;
  stripeSubscriptionId: string;
  status: 'active' | 'canceled' | 'past_due' | 'unpaid';
  currentPeriodStart: Date;
  currentPeriodEnd: Date;
  cancelAtPeriodEnd: boolean;
  createdAt: Date;
  updatedAt: Date;
}
```

#### PaymentMethod
```typescript
interface PaymentMethod {
  id: string;
  userId: string;
  stripePaymentMethodId: string;
  type: 'card' | 'google_pay';
  last4?: string;
  brand?: string;
  expiryMonth?: number;
  expiryYear?: number;
  googlePayDetails?: {
    email: string;
    name: string;
  };
  isDefault: boolean;
  createdAt: Date;
}
```

#### UserDecisionHistory
Tracks patterns across multiple user scenarios for pattern analysis.

```typescript
interface UserDecisionHistory {
  userId: string;
  scenarios: ScenarioSummary[];
  identifiedPatterns: DecisionPattern[];
  riskProfile: RiskProfile;
  growthAreas: string[];
  lastAnalyzed: Date;
}
```

#### RippleEffect
Models multi-dimensional impact of decisions across life areas.

```typescript
interface RippleEffect {
  dimension: LifeDimension;
  beforeScore: number;
  afterScore: number;
  impactMagnitude: number;
  timeToImpact: number;
  confidence: number;
  explanation: string;
  interconnections: DimensionConnection[];
}
```

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system—essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

Before defining the correctness properties, I need to analyze the acceptance criteria to determine which ones are testable as properties, examples, or edge cases.

### Property Reflection

After analyzing all acceptance criteria, I identified several areas where properties can be consolidated to eliminate redundancy:

- Timeline generation properties (1.1, 1.2, 1.3) can be combined into multimodal input processing
- Display requirement properties (2.2, 3.2, 3.3, 4.2) can be consolidated into UI element requirements
- Evidence integration properties (5.1, 5.2, 5.3) test similar evidence incorporation behavior
- Pattern recognition properties (7.2, 7.3, 7.4) can be combined into general pattern detection
- Storage properties (10.1, 10.2, 10.3) represent basic CRUD operations that can be consolidated
- Subscription management properties (9.1-9.4) can be combined into access control validation

### Correctness Properties

Property 1: Text-Based Timeline Generation
*For any* valid text decision input, the system should generate between 3 and 5 alternative timelines that change exactly one historical variable while keeping other conditions constant
**Validates: Requirements 1.1, 1.4**

Property 2: Timeline Content Completeness
*For any* generated timeline, it should include turning points, trade-offs, step-by-step causal explanations, and impacts across all five life dimensions (career, health, finances, social life, mental resilience)
**Validates: Requirements 1.5, 2.1, 3.1**

Property 3: Plausibility Rating Assignment
*For any* generated scenario, it should have exactly one plausibility rating (Highly/Moderately/Low Probability) and scenarios with similar ratings should be ranked by probability score
**Validates: Requirements 4.1, 4.2, 4.5**

Property 4: Context Integration Impact
*For any* scenario generation with additional context provided, the resulting timelines should appropriately incorporate the contextual information and reflect its influence on relevant life dimensions
**Validates: Requirements 5.2, 5.4, 5.5**

Property 5: Growth vs Outcome Analysis
*For any* generated scenario comparison, the system should distinguish between material outcomes and personal growth opportunities, especially highlighting hidden advantages in apparently negative outcomes
**Validates: Requirements 6.1, 6.2, 6.3, 6.4, 6.5**

Property 6: Decision Pattern Recognition
*For any* user with multiple submitted scenarios, the system should identify recurring decision patterns (fear-driven, avoidance, risk tolerance) and generate corresponding risk profiles
**Validates: Requirements 7.1, 7.2, 7.3, 7.4**

Property 7: Actionable Insight Generation
*For any* completed scenario analysis, the system should generate specific actionable recommendations that are directly traceable to analysis insights and prioritized by potential impact
**Validates: Requirements 8.1, 8.3, 8.4, 8.5**

Property 8: Authentication and Account Management
*For any* user registration or login attempt, the system should support email, Gmail, and Facebook authentication methods, require email verification for email signups, and allow complete account deletion with data removal
**Validates: Requirements 9.1, 9.2, 9.3, 9.4, 9.5**

Property 9: Premium Access and Payment Processing
*For any* user subscription interaction, the system should enforce trial limits (exactly 3 for new users), process payments through Stripe with Google Pay support, immediately activate premium "Access" features upon successful payment, and gracefully handle subscription cancellations and failures
**Validates: Requirements 10.1, 10.2, 10.3, 10.4, 10.5, 10.6, 10.7**

Property 10: Data Persistence and Security
*For any* user data (scenarios, patterns, payment information), the system should securely store information with encryption, enable retrieval on subsequent visits, and permanently delete data upon user request
**Validates: Requirements 11.1, 11.2, 11.3, 11.4, 11.5**

Property 11: AI Service Integration
*For any* counterfactual query, the system should utilize Gemini 3 for causal reasoning, process text inputs appropriately, and provide clear error handling when AI services fail
**Validates: Requirements 12.1, 12.2, 12.4, 12.5**

Property 12: Interactive Visualization Requirements
*For any* displayed scenario, visualizations should include interactive and responsive charts, expandable causal nodes, before-after radar charts, timeline graphs, and clear positive/negative impact distinctions
**Validates: Requirements 2.2, 2.3, 3.2, 3.3, 3.4, 3.5, 13.2**

Property 13: Cross-Platform Accessibility
*For any* user accessing the platform, the system should provide full functionality on mobile devices, maintain context during navigation, and comply with WCAG accessibility guidelines
**Validates: Requirements 13.3, 13.4, 13.5**

## Error Handling

The What If Engine implements comprehensive error handling across all system layers to ensure graceful degradation and clear user feedback.

### Authentication and Payment Errors
- **OAuth Provider Failures**: Graceful fallback to email registration with clear error messaging
- **Email Verification Issues**: Resend verification options and clear status indicators
- **Payment Processing Failures**: Clear error messages with retry options and support contact for both card and Google Pay transactions
- **Google Pay Integration Errors**: Fallback to standard card payment with clear user guidance
- **Subscription Status Conflicts**: Automatic reconciliation between Stripe and local database
- **Account Deletion Errors**: Comprehensive cleanup with rollback capabilities if partial deletion occurs

### AI Service Failures
- **Gemini 3 Unavailable**: Fall back to cached similar scenarios with clear indication of limited functionality
- **Text Processing Errors**: Provide simplified processing option and notify user of reduced capability
- **Timeout Handling**: Display progress indicators for long-running AI operations and allow cancellation

### Data Layer Errors
- **Firebase Connection Issues**: Implement offline mode with local storage and sync when connection restored
- **Storage Quota Exceeded**: Provide clear messaging and options for data cleanup or upgrade
- **Corruption Detection**: Validate data integrity and provide recovery options

### User Input Validation
- **Invalid Text Format**: Clear error messages for unsupported characters or formats
- **Excessive Text Length**: Automatic truncation with user consent or length limit guidance
- **Malformed Requests**: Sanitize inputs and provide helpful correction suggestions

### Subscription and Access Control
- **Payment Processing Failures**: Clear error messages with retry options and support contact
- **Trial Limit Edge Cases**: Handle concurrent requests gracefully to prevent over-limit scenarios
- **Session Management**: Automatic session refresh and clear re-authentication flows
- **Subscription Sync Issues**: Webhook handling for Stripe events with retry mechanisms

## Testing Strategy

The What If Engine employs a dual testing approach combining unit tests for specific scenarios with property-based tests for comprehensive coverage.

### Unit Testing Focus Areas
- **Specific Example Scenarios**: Test known decision types with expected outcomes
- **Edge Cases**: Empty inputs, maximum file sizes, boundary conditions
- **Integration Points**: API endpoints, database connections, AI service interfaces
- **Error Conditions**: Network failures, invalid inputs, service unavailability

### Property-Based Testing Configuration
- **Testing Framework**: Use Hypothesis (Python) or fast-check (TypeScript) for property-based testing
- **Iteration Count**: Minimum 100 iterations per property test to ensure comprehensive coverage
- **Test Tagging**: Each property test tagged with format: **Feature: what-if-engine, Property {number}: {property_text}**

### Property Test Implementation Requirements
- Each correctness property must be implemented by exactly one property-based test
- Tests should generate random valid inputs within realistic constraints
- Property violations should provide clear counterexamples for debugging
- Test data generators should reflect real-world decision scenarios and evidence types

### Testing Data Strategy
- **Synthetic Decision Scenarios**: Generate realistic but anonymized decision contexts
- **Mock Context Information**: Create representative additional context for testing integration
- **User Journey Simulation**: Test complete workflows from input to actionable insights
- **Performance Benchmarking**: Validate response times under various load conditions

### Continuous Integration Requirements
- All property tests must pass before deployment
- Performance regression testing for AI processing times
- Accessibility compliance verification using automated tools
- Security scanning for data handling and storage components