# Features

## Core Capabilities

### 1. Text-to-Animation
- **Natural Language Interface**: Users describe animations in plain English (e.g., "A red ball bouncing on a blue table").
- **Generative AI**: Leverages Anthropic's Claude models to interpret prompts and generate precise Remotion code.

### 2. Local Architecture (Privacy & Control)
- **Local Claude CLI**: Integrates directly with the `claude` CLI tool running on the host machine.
- **Zero-API-Key Exposure**: No need to expose API keys in the application code; authentication is handled by the local CLI environment.
- **Data Privacy**: Prompts are processed through the authenticated local session.

### 3. Browser-Native Rendering
- **No Video Export Required**: Renders animations directly into the browser DOM using HTML/CSS/SVG primitives.
- **Interactive Player**: Uses `@remotion/player` to provide timeline controls (play, pause, scrub) without generating heavy video files.
- **Instant Preview**: Immediate feedback loop compared to traditional rendering pipelines.

### 4. Dynamic Component Library (Character Creation)
- **Character Creation Workflow**: Dedicated UI for creating reusable visual components ("Characters") via text prompts.
- **Context-Aware Generation**: The system automatically informs Claude about available components, allowing it to compose complex scenes from existing primitives.
- **Runtime Injection**: Components are securely injected into the evaluation scope, enabling seamless integration of handwritten code with AI-generated compositions.

### 5. Technical Implementation
- **Dynamic Code Evaluation**: securely compiles and executes generated React components on the client side using a scoped execution environment.
- **Server Actions**: Uses Next.js Server Actions to bridge the client UI with the system-level Claude CLI process.
- **Modern Stack**: Built with Next.js 14 (App Router), TypeScript, and Tailwind CSS for a responsive and type-safe experience.
