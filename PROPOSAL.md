# Project Proposal

## Design and Evaluation of a Data-Driven Mobile Framework for Early Identification and Anonymous Intervention of Psychological Distress Among the Youth

---

### 1. Introduction

#### 1.1 Background

Psychological distress among young people is a growing public health concern. Many youths hesitate to seek traditional mental health support due to stigma, cost, and fear of being identified. At the same time, early signs of distress—such as sustained low mood, changes in sleep, or reduced engagement—often go unnoticed until they escalate. Mobile technology offers a way to reach young people in a familiar, private environment and to use the data they voluntarily provide to identify patterns that may indicate distress and to offer timely, anonymous intervention.

#### 1.2 Problem Statement

Youth in many contexts, including Ghana and Nigeria, face barriers to accessing mental health care: limited services, stigma, and concerns about privacy. There is a need for a **mobile framework** that (1) uses **data-driven methods** to support **early identification** of psychological distress from user-generated data (e.g. mood, journaling, sleep), and (2) delivers **anonymous intervention**—such as tailored resources, supportive chat, and crisis signposting—without requiring users to disclose their identity or attend in-person services first.

#### 1.3 Project Topic Alignment

This project proposes the **design and evaluation** of such a framework. The **design** is realised as a mobile application (InnerEase) that implements data collection, pattern detection, and intervention delivery. The **evaluation** can be conducted through user studies, usability testing, and/or analysis of engagement and outcome indicators to assess effectiveness and acceptability among the target population (youth).

---

### 2. Objectives

#### 2.1 General Objective

To design and evaluate a data-driven mobile framework that supports early identification of psychological distress among youth and provides anonymous, evidence-informed intervention through a single mobile application.

#### 2.2 Specific Objectives

1. **Design a mobile framework** that integrates:
   - **Data collection**: Daily mood check-ins, optional journal entries, and optional sleep logging.
   - **Early identification**: Local computation of wellness indicators (e.g. mood trends, distress score, risk level) from the collected data.
   - **Anonymous intervention**: Access to curated resources, anonymous AI-supported chat, and crisis helplines without requiring real-name identification.

2. **Implement anonymous usage** so that users can engage with the app using a chosen username only, with no requirement to provide real names, phone numbers, or other identifying information for core features.

3. **Provide data-driven, in-app interventions** such as:
   - Contextual prompts (e.g. “Consider talking to someone”) when mood patterns suggest sustained distress.
   - Tailored wellness recommendations based on computed risk level.
   - Rotating, evidence-based resources (articles, exercises, audio/video) with clear source attribution.
   - Anonymous chat with an AI agent designed to listen and support (with signposting to human and crisis services where appropriate).
   - Direct access to crisis and emergency numbers (e.g. for Ghana and Nigeria).

4. **Evaluate the framework** (e.g. through usability testing, surveys, or engagement metrics) to assess acceptability, perceived usefulness, and feasibility among youth.

---

### 3. Scope and Delimitations

#### 3.1 Scope

- **Target users**: Youth (e.g. late adolescence to young adulthood), with initial focus on contexts where the app is deployed (including Ghana and Nigeria as reflected in crisis and resource content).
- **Platform**: A single cross-platform mobile application (e.g. React Native / Expo) that runs on smartphones.
- **Data**: Mood, journal, and optional sleep data stored locally on the device; early identification logic runs on-device (no mandatory backend for core analytics).
- **Interventions**: In-app only—curated resources, anonymous AI chat, mood-based prompts, wellness recommendations, and crisis signposting. The framework does not replace clinical diagnosis or treatment.

#### 3.2 Delimitations

- The framework is not a diagnostic tool and does not provide medical or clinical diagnosis.
- Anonymous AI chat is supportive and signposting in nature; it does not replace licensed human therapy.
- Evaluation may be limited to feasibility, acceptability, and engagement rather than clinical outcomes, depending on resources and ethics approval.

---

### 4. Methodology

#### 4.1 Design Approach

- **Requirements analysis**: Identify needs of youth and stakeholders (privacy, accessibility, relevance to local context).
- **Framework design**: Define architecture for (a) data capture, (b) local analytics for early identification, and (c) intervention delivery (resources, chat, prompts, crisis links).
- **Implementation**: Build the mobile application implementing the above; use established tools and libraries (e.g. React Native, Expo) and align with platform guidelines (iOS/Android).

#### 4.2 Early Identification (Data-Driven Component)

- **Inputs**: Daily mood (e.g. great / good / okay / bad / awful), optional journal entries, optional sleep duration.
- **Processing**: Over a rolling window (e.g. 14 days), compute:
  - Mood frequency and average “distress” score.
  - Dominant mood and counts of “good” vs “bad” days.
  - Optional: sleep averages and variance; journal frequency.
- **Outputs**:
  - A simple risk or wellness level (e.g. low / medium / high) and/or a wellness score.
  - Logic-based rules for in-app prompts (e.g. show “Consider talking to someone” when dominant mood is bad/awful for at least a set number of days).
- All of the above can be implemented **on-device** to preserve privacy and support anonymous use.

#### 4.3 Anonymous Intervention Components

- **Identity**: Login or use with a chosen username only; no real name or phone required for core features.
- **Resources**: Curated articles, exercises, and audio/video with clear source attribution (e.g. NIMH, Mayo Clinic, Mind, WHO) and rotation so content stays relevant; inclusion of crisis and emergency information for Ghana and Nigeria.
- **Chat**: An AI agent (e.g. LLM-based) configured to listen, reflect, and signpost to human support and crisis services; no storage of identifying information; conversations framed as anonymous.
- **Prompts and recommendations**: Shown in-app based on mood-based logic and wellness level (e.g. encourage resources, suggest talking to someone, or “keep it up” when patterns are positive).
- **Crisis**: Prominent access to crisis helplines and emergency numbers for the target regions.

#### 4.4 Evaluation (Proposed)

- **Usability**: Task-based testing and/or System Usability Scale (SUS) with a sample of youth.
- **Acceptability**: Short surveys on perceived usefulness, trust, and willingness to recommend.
- **Engagement**: Optional analysis of anonymised, aggregate usage (e.g. frequency of mood check-ins, resource views, chat use) to assess feasibility and engagement.
- **Ethics**: Evaluation conducted with appropriate consent and data handling; no collection of identifying data beyond what users voluntarily provide (e.g. username).

---

### 5. Expected Outcomes and Deliverables

#### 5.1 Deliverables

1. **Documented framework design**: Architecture and rationale for data collection, early identification logic, and intervention components.
2. **Functional mobile application**: Implemented app (e.g. InnerEase) that realises the framework on a mobile platform.
3. **Evaluation report**: Results of usability, acceptability, and/or engagement evaluation with the target population.
4. **Documentation**: User-facing and/or technical documentation as required by the project.

#### 5.2 Expected Outcomes

- A reusable **mobile framework** that can support future extensions (e.g. more regions, more languages, or integration with research or care pathways under appropriate ethics).
- Evidence on whether such a **data-driven, anonymous** approach is **acceptable and feasible** among youth.
- A **proof-of-concept** that early identification (from mood/journal/sleep) can be combined with anonymous intervention (resources, chat, crisis signposting) in one mobile product.

---

### 6. Significance

- **Youth**: Offers a low-threshold, private way to check in on mental wellness and access support and crisis information without disclosing identity.
- **Research and practice**: Demonstrates a concrete design for combining **data-driven early identification** with **anonymous intervention** in a mobile framework, with potential to inform similar systems in other regions or age groups.
- **Context**: Aligns with the need for scalable, stigma-sensitive options in settings where mental health services are limited or underused, including Ghana and Nigeria.

---

### 7. Conclusion

This proposal outlines the design and evaluation of a **data-driven mobile framework** for **early identification** and **anonymous intervention** of psychological distress among youth. The framework is realised as a mobile application that collects mood, journal, and optional sleep data; runs local logic to derive wellness and risk indicators; and delivers interventions such as tailored prompts, curated resources, anonymous AI-supported chat, and crisis signposting—all without requiring users to reveal their real identity. The project is scoped to design, implementation, and evaluation (e.g. usability and acceptability) so as to assess whether the approach is feasible and acceptable for the target population and to produce a reusable basis for future work in this area.

---

**Document version**: 1.0  
**Project**: InnerEase — Data-Driven Mobile Framework for Early Identification and Anonymous Intervention of Psychological Distress Among the Youth
