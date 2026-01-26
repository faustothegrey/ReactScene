'use server';

import { spawn } from 'child_process';
import ts from 'typescript';

export async function generateCompositionCode(userPrompt: string): Promise<string> {
  // Construct the full prompt including system instructions
  const fullPrompt = `Generate a Remotion composition component based on the user's prompt.

Rules:
- Export as default function component
- Use Remotion hooks: useCurrentFrame, useVideoConfig, interpolate, spring, AbsoluteFill, Sequence
- Use only React and Remotion imports (no external dependencies)
- Keep it self-contained and functional
- Return ONLY the component code, no markdown, no explanations
- Use TypeScript with proper types
- Make animations smooth and visually appealing
- Default export MUST be named "RemotionComposition" for consistency.

User prompt: ${userPrompt}

Generate the composition code now:`;

  return new Promise((resolve, reject) => {
    // Spawn Claude CLI process
    // Use absolute path and ignore stdin to prevent hanging
    const claudePath = '/Users/fausto/.local/bin/claude';
    const claude = spawn(claudePath, ['-p', fullPrompt, '--dangerously-skip-permissions'], {
      stdio: ['ignore', 'pipe', 'pipe']
    });

    let output = '';
    let errorOutput = '';

    // Capture stdout
    claude.stdout.on('data', (data: Buffer) => {
      output += data.toString();
    });

    // Capture stderr
    claude.stderr.on('data', (data: Buffer) => {
      errorOutput += data.toString();
    });

    // Handle process completion
    claude.on('close', (code: number) => {
      if (code !== 0) {
        reject(new Error(`Claude process exited with code ${code}: ${errorOutput}`));
        return;
      }

      let cleanedCode = output.trim();

      // Extract code block if present
      const codeBlockRegex = /```(?:typescript|tsx|jsx|js)?\n([\s\S]*?)```/;
      const match = cleanedCode.match(codeBlockRegex);

      if (match) {
        cleanedCode = match[1].trim();
      } else {
        // Fallback cleanup if no blocks found
        cleanedCode = cleanedCode
          .replace(/^```typescript\n?/, '')
          .replace(/^```tsx\n?/, '')
          .replace(/^```\n?/, '')
          .replace(/```$/, '');
      }

      // Final trim
      cleanedCode = cleanedCode.trim();

      // Transpile to JS (remove types and JSX)
      try {
        const transpiled = ts.transpileModule(cleanedCode, {
          compilerOptions: {
            module: ts.ModuleKind.ESNext,
            target: ts.ScriptTarget.ESNext,
            jsx: ts.JsxEmit.React,
          }
        });
        resolve(transpiled.outputText);
      } catch (err: unknown) {
        const errorMessage = err instanceof Error ? err.message : String(err);
        reject(new Error(`Transpilation failed: ${errorMessage}`));
      }
    });

    // Handle errors
    claude.on('error', (error: Error) => {
      reject(new Error(`Failed to spawn Claude process: ${error.message}`));
    });
  });
}
