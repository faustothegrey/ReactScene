
# Main Project Idea and Architecture

## Main Idea

ReactScene is a text-to-video generation system that combines Remotion with Claude CLI. Users enter text prompts in a web interface, Claude interprets the prompt and generates Remotion code, which is then rendered into the browser dom (no need to convert it to a video).

For example, a user would enter a prompt like "A red ball bouncing on a blue table" and Claude would generate Remotion code that renders a red ball bouncing on a blue table in the browser.

## Architecture

1. Use Remotion's Player component
This is the most straightforward approach. The @remotion/player package lets you embed Remotion compositions directly in your web app as interactive, controllable animations:
jsximport { Player } from '@remotion/player';
import { MyComposition } from './MyComposition';

function App() {
  return (
    <Player
      component={MyComposition}
      durationInFrames={150}
      compositionWidth={1920}
      compositionHeight={1080}
      fps={30}
      controls
    />
  );
}
The Player renders everything as regular DOM elements and gives you playback controls, looping, and programmatic control over playback.
2. Use Remotion's hooks directly
You can import Remotion's animation hooks like useCurrentFrame(), useVideoConfig(), interpolate(), etc. into any React component and use them for animations without the Player wrapper. You'd need to provide the context yourself, but it gives you maximum flexibility.
3. Extract the animation logic
Since Remotion's core is just React with some animation utilities, you could use the same interpolate() functions and frame-based thinking with your own timing system (like requestAnimationFrame or even CSS animations).
The Player approach is probably what you want - it gives you Remotion's declarative, frame-based animation model while rendering directly to the DOM. Would you like help setting up a specific animation scenario?My idea is this: claude AI can generate a composition component on the fly in the server side, based on a specific prompt of a user, then I'd like to pass the generated code to the player (which is in the front-end). Propose an architecture for this specification. I'll work within the next.js framework, so you can certainly leverage any feature of this framework may be suitable to reach this goal11:26Great idea! Here's an architecture that leverages Next.js features to dynamically generate and render Remotion compositions:
Architecture Overview
Flow: User prompt → Server generates composition code → Client receives and dynamically renders in Player
Proposed Architecture
1. API Route for Code Generation (Server-side)
typescript// app/api/generate-composition/route.ts
import Anthropic from '@anthropic-ai/sdk';

export async function POST(request: Request) {
  const { prompt } = await request.json();
  
  const anthropic = new Anthropic({
    apiKey: process.env.ANTHROPIC_API_KEY,
  });

  const message = await anthropic.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 4096,
    messages: [{
      role: 'user',
      content: `Generate a Remotion composition component based on this prompt: "${prompt}"
      
Rules:
- Export a default function component
- Use Remotion hooks: useCurrentFrame, useVideoConfig, interpolate, spring
- Use only React and Remotion imports
- Keep it self-contained (no external dependencies beyond React/Remotion)
- Return ONLY the component code, no explanations
- Use TypeScript

Example structure:
import { useCurrentFrame, useVideoConfig, interpolate } from 'remotion';

export default function MyComposition() {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  // ... animation logic
  return <div>...</div>;
}`
    }],
  });

  const code = message.content[0].type === 'text' ? message.content[0].text : '';
  
  return Response.json({ code });
}
2. Client Component with Dynamic Composition Loading
typescript// app/components/DynamicCompositionPlayer.tsx
'use client';

import { Player } from '@remotion/player';
import { useState } from 'react';
import * as Remotion from 'remotion';
import React from 'react';

export function DynamicCompositionPlayer() {
  const [composition, setComposition] = useState<React.ComponentType | null>(null);
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);

  const generateComposition = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/generate-composition', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt }),
      });
      
      const { code } = await response.json();
      
      // Dynamically evaluate the code
      const ComponentModule = evaluateComponent(code);
      setComposition(() => ComponentModule);
    } catch (error) {
      console.error('Failed to generate composition:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        <input
          type="text"
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="Describe your animation..."
          className="flex-1 px-4 py-2 border rounded"
        />
        <button
          onClick={generateComposition}
          disabled={loading}
          className="px-6 py-2 bg-blue-600 text-white rounded"
        >
          {loading ? 'Generating...' : 'Generate'}
        </button>
      </div>

      {composition && (
        <Player
          component={composition}
          durationInFrames={150}
          compositionWidth={1920}
          compositionHeight={1080}
          fps={30}
          controls
          style={{ width: '100%' }}
        />
      )}
    </div>
  );
}

// Safe code evaluation function
function evaluateComponent(code: string): React.ComponentType {
  // Create a function that has access to React and Remotion
  const func = new Function('React', 'Remotion', `
    const { useCurrentFrame, useVideoConfig, interpolate, spring, Sequence, AbsoluteFill } = Remotion;
    ${code}
    return default;
  `);
  
  return func(React, Remotion);
}
3. Main Page
typescript// app/page.tsx
import { DynamicCompositionPlayer } from './components/DynamicCompositionPlayer';

export default function Home() {
  return (
    <main className="container mx-auto p-8">
      <h1 className="text-3xl font-bold mb-8">
        AI-Generated Remotion Compositions
      </h1>
      <DynamicCompositionPlayer />
    </main>
  );
}
4. Enhanced Version with Server Actions (Alternative)
typescript// app/actions.ts
'use server';

import Anthropic from '@anthropic-ai/sdk';

export async function generateCompositionCode(prompt: string) {
  const anthropic = new Anthropic({
    apiKey: process.env.ANTHROPIC_API_KEY,
  });

  const message = await anthropic.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 4096,
    messages: [{ role: 'user', content: `...` }],
  });

  return message.content[0].type === 'text' ? message.content[0].text : '';
}
Security Considerations
Important: Dynamically evaluating code is risky. Consider these safeguards:

Sandboxing: Use an iframe with sandboxed attributes
Code validation: Parse and validate the generated code before execution
Rate limiting: Limit API calls per user
CSP headers: Configure Content Security Policy appropriately

Safer Alternative: Pre-defined Templates
typescript// Store generated compositions server-side with unique IDs
// Client fetches and renders pre-approved compositions
// This avoids client-side code evaluation entirely
Package Dependencies
json{
  "dependencies": {
    "next": "^14.0.0",
    "react": "^18.2.0",
    "remotion": "^4.0.0",
    "@remotion/player": "^4.0.0",
    "@anthropic-ai/sdk": "^0.20.0"
  }
}
This architecture gives you dynamic, AI-generated Remotion compositions while keeping the generation secure on the server. Would you like me to elaborate on any specific part or discuss the security implications further?I will not use remote api but I'll instantiate an instance of claude console spawning a new process on the server side, then capturing the output11:30Excellent approach! Using the local Claude CLI avoids API costs and gives you more control. Here's an updated architecture:
Architecture with Claude CLI Process
1. Server Action with Child Process
typescript// app/actions.ts
'use server';

import { exec } from 'child_process';
import { promisify } from 'util';
import fs from 'fs/promises';
import path from 'path';

const execAsync = promisify(exec);

export async function generateCompositionCode(userPrompt: string): Promise<string> {
  const tempDir = path.join(process.cwd(), 'temp');
  await fs.mkdir(tempDir, { recursive: true });
  
  const promptFile = path.join(tempDir, `prompt-${Date.now()}.txt`);
  
  const systemPrompt = `Generate a Remotion composition component based on the user's prompt.

Rules:
- Export as default function component
- Use Remotion hooks: useCurrentFrame, useVideoConfig, interpolate, spring
- Use only React and Remotion imports (no external dependencies)
- Keep it self-contained and functional
- Return ONLY the component code, no markdown, no explanations
- Use TypeScript with proper types
- Make animations smooth and visually appealing

Example structure:
import { useCurrentFrame, useVideoConfig, interpolate, AbsoluteFill } from 'remotion';

export default function MyComposition() {
  const frame = useCurrentFrame();
  const { fps, durationInFrames, width, height } = useVideoConfig();
  
  const opacity = interpolate(frame, [0, 30], [0, 1], { extrapolateRight: 'clamp' });
  
  return (
    <AbsoluteFill style={{ backgroundColor: '#000' }}>
      <div style={{ opacity }}>
        {/* Your animation */}
      </div>
    </AbsoluteFill>
  );
}

User prompt: ${userPrompt}

Generate the composition code now:`;

  await fs.writeFile(promptFile, systemPrompt);

  try {
    // Execute Claude CLI and capture output
    const { stdout, stderr } = await execAsync(
      `claude -p "${promptFile}"`,
      {
        maxBuffer: 1024 * 1024 * 10, // 10MB buffer
        timeout: 30000, // 30 second timeout
      }
    );

    if (stderr) {
      console.error('Claude CLI stderr:', stderr);
    }

    // Clean up temp file
    await fs.unlink(promptFile).catch(() => {});

    // Extract code from response (remove any markdown formatting)
    let code = stdout.trim();
    
    // Remove markdown code blocks if present
    code = code.replace(/```typescript\n?/g, '').replace(/```tsx\n?/g, '').replace(/```\n?/g, '');
    
    return code;
  } catch (error) {
    await fs.unlink(promptFile).catch(() => {});
    throw new Error(`Failed to generate composition: ${error}`);
  }
}
2. Alternative: Using stdin/stdout Streams
typescript// app/lib/claude-process.ts
'use server';

import { spawn } from 'child_process';

export async function generateCompositionWithStream(userPrompt: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const systemPrompt = `Generate a Remotion composition component based on this prompt: "${userPrompt}"

Rules:
- Export as default function component
- Use Remotion hooks: useCurrentFrame, useVideoConfig, interpolate, spring
- Use only React and Remotion imports
- Keep it self-contained
- Return ONLY the component code, no markdown, no explanations
- Use TypeScript

Generate the code now:`;

    // Spawn Claude CLI process
    const claude = spawn('claude', [], {
      stdio: ['pipe', 'pipe', 'pipe'],
    });

    let output = '';
    let errorOutput = '';

    // Send prompt to stdin
    claude.stdin.write(systemPrompt);
    claude.stdin.end();

    // Capture stdout
    claude.stdout.on('data', (data) => {
      output += data.toString();
    });

    // Capture stderr
    claude.stderr.on('data', (data) => {
      errorOutput += data.toString();
    });

    // Handle process completion
    claude.on('close', (code) => {
      if (code !== 0) {
        reject(new Error(`Claude process exited with code ${code}: ${errorOutput}`));
        return;
      }

      // Clean up markdown formatting
      let cleanedCode = output.trim();
      cleanedCode = cleanedCode
        .replace(/```typescript\n?/g, '')
        .replace(/```tsx\n?/g, '')
        .replace(/```javascript\n?/g, '')
        .replace(/```jsx\n?/g, '')
        .replace(/```\n?/g, '');

      resolve(cleanedCode);
    });

    // Handle errors
    claude.on('error', (error) => {
      reject(new Error(`Failed to spawn Claude process: ${error.message}`));
    });

    // Timeout after 30 seconds
    setTimeout(() => {
      claude.kill();
      reject(new Error('Claude process timed out'));
    }, 30000);
  });
}
3. Client Component (Same as before but with server action)
typescript// app/components/DynamicCompositionPlayer.tsx
'use client';

import { Player } from '@remotion/player';
import { useState } from 'react';
import * as Remotion from 'remotion';
import React from 'react';
import { generateCompositionCode } from '../actions';

export function DynamicCompositionPlayer() {
  const [composition, setComposition] = useState<React.ComponentType | null>(null);
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [generatedCode, setGeneratedCode] = useState<string>('');

  const generateComposition = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const code = await generateCompositionCode(prompt);
      setGeneratedCode(code);
      
      // Dynamically evaluate the code
      const ComponentModule = evaluateComponent(code);
      setComposition(() => ComponentModule);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate composition');
      console.error('Generation error:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        <input
          type="text"
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="Describe your animation (e.g., 'bouncing ball with trail effect')"
          className="flex-1 px-4 py-2 border rounded"
          onKeyDown={(e) => e.key === 'Enter' && generateComposition()}
        />
        <button
          onClick={generateComposition}
          disabled={loading || !prompt.trim()}
          className="px-6 py-2 bg-blue-600 text-white rounded disabled:bg-gray-400"
        >
          {loading ? 'Generating...' : 'Generate'}
        </button>
      </div>

      {error && (
        <div className="p-4 bg-red-100 border border-red-400 text-red-700 rounded">
          {error}
        </div>
      )}

      {composition && (
        <div className="space-y-4">
          <Player
            component={composition}
            durationInFrames={150}
            compositionWidth={1920}
            compositionHeight={1080}
            fps={30}
            controls
            loop
            style={{ width: '100%', maxWidth: '960px' }}
          />
          
          <details className="mt-4">
            <summary className="cursor-pointer text-sm text-gray-600 hover:text-gray-900">
              View Generated Code
            </summary>
            <pre className="mt-2 p-4 bg-gray-100 rounded overflow-x-auto text-sm">
              <code>{generatedCode}</code>
            </pre>
          </details>
        </div>
      )}
    </div>
  );
}

function evaluateComponent(code: string): React.ComponentType {
  try {
    const func = new Function('React', 'Remotion', `
      const { 
        useCurrentFrame, 
        useVideoConfig, 
        interpolate, 
        spring, 
        Sequence, 
        AbsoluteFill,
        Easing
      } = Remotion;
      
      ${code}
      
      return (typeof default !== 'undefined') ? default : null;
    `);
    
    const Component = func(React, Remotion);
    
    if (!Component) {
      throw new Error('No default export found in generated code');
    }
    
    return Component;
  } catch (err) {
    throw new Error(`Failed to evaluate component: ${err}`);
  }
}
4. Environment Setup
Make sure Claude CLI is installed and accessible:
bash# Install Claude CLI (if not already installed)
# Follow instructions at https://docs.anthropic.com/claude/docs/claude-code

# Verify installation
claude --version
5. Configuration Options
typescript// app/config/claude.ts
export const CLAUDE_CONFIG = {
  timeout: 30000, // 30 seconds
  maxBuffer: 10 * 1024 * 1024, // 10MB
  model: 'claude-sonnet-4-20250514', // if CLI supports model selection
};
Benefits of This Approach

No API costs - Uses local Claude instance
Better control - Direct process management
Streaming support - Can implement real-time code generation feedback
Offline capability - Works without internet (if CLI supports it)

Considerations

Ensure the server has Claude CLI properly installed and configured
Handle process cleanup to avoid zombie processes
Consider implementing a queue system if you expect high concurrent usage
Cache generated compositions to avoid regenerating the same prompts