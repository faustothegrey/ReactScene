'use server';

import { spawn } from 'child_process';
import ts from 'typescript';
import fs from 'fs/promises';
import path from 'path';

export type CharacterResult = {
  success: boolean;
  componentName?: string;
  error?: string;
  code?: string;
};

export type CharacterInfo = {
  name: string;
  code: string;
};

function isValidPascalCase(name: string): boolean {
  return /^[A-Z][a-zA-Z0-9]*$/.test(name);
}

function extractCodeBlock(output: string): string {
  let cleanedCode = output.trim();

  const codeBlockRegex = /```(?:typescript|tsx|jsx|js)?\n([\s\S]*?)```/;
  const match = cleanedCode.match(codeBlockRegex);

  if (match) {
    cleanedCode = match[1].trim();
  } else {
    cleanedCode = cleanedCode
      .replace(/^```typescript\n?/, '')
      .replace(/^```tsx\n?/, '')
      .replace(/^```\n?/, '')
      .replace(/```$/, '');
  }

  return cleanedCode.trim();
}

function transpileCode(code: string): string {
  const result = ts.transpileModule(code, {
    compilerOptions: {
      module: ts.ModuleKind.ESNext,
      target: ts.ScriptTarget.ESNext,
      jsx: ts.JsxEmit.React,
    },
  });
  return result.outputText;
}

function runClaudeCLI(prompt: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const claudePath = '/Users/fausto/.local/bin/claude';
    const claude = spawn(claudePath, ['-p', prompt, '--dangerously-skip-permissions'], {
      stdio: ['ignore', 'pipe', 'pipe']
    });

    let output = '';
    let errorOutput = '';

    claude.stdout.on('data', (data: Buffer) => {
      output += data.toString();
    });

    claude.stderr.on('data', (data: Buffer) => {
      errorOutput += data.toString();
    });

    claude.on('close', (code: number) => {
      if (code !== 0) {
        reject(new Error(`Claude process exited with code ${code}: ${errorOutput}`));
        return;
      }
      resolve(output);
    });

    claude.on('error', (error: Error) => {
      reject(new Error(`Failed to spawn Claude process: ${error.message}`));
    });
  });
}

export async function getCharacters(): Promise<CharacterInfo[]> {
  const animationsDir = path.join(process.cwd(), 'app', 'animations');
  const characters: CharacterInfo[] = [];

  try {
    const files = await fs.readdir(animationsDir);
    const componentFiles = files.filter(
      (f) => f.endsWith('.tsx') && f !== 'index.tsx'
    );

    for (const file of componentFiles) {
      const name = file.replace('.tsx', '');
      const filePath = path.join(animationsDir, file);

      try {
        const content = await fs.readFile(filePath, 'utf-8');
        const transpiledCode = transpileCode(content);
        characters.push({ name, code: transpiledCode });
      } catch (err) {
        // Log error but continue with other files
        console.error(`Failed to process ${file}:`, err);
      }
    }
  } catch (err) {
    console.error('Failed to read animations directory:', err);
  }

  return characters;
}

export async function createCharacterComponent(
  userPrompt: string,
  componentName: string
): Promise<CharacterResult> {
  // Validate component name
  if (!componentName || !isValidPascalCase(componentName)) {
    return {
      success: false,
      error: 'Component name must be PascalCase (e.g., FireDragon, BlueCircle)',
    };
  }

  const animationsDir = path.join(process.cwd(), 'app', 'animations');
  const componentPath = path.join(animationsDir, `${componentName}.tsx`);
  const indexPath = path.join(animationsDir, 'index.ts');

  // Check if component already exists
  try {
    await fs.access(componentPath);
    return {
      success: false,
      error: `A component named "${componentName}" already exists`,
    };
  } catch {
    // File doesn't exist, which is what we want
  }

  // Construct prompt for character generation
  const fullPrompt = `Generate a React component for a visual character/element based on the user's description.

STRICT RULES:
- Export as a named export: export const ${componentName}: React.FC = () => { ... }
- DO NOT use AbsoluteFill or any absolute positioning
- DO NOT use position: absolute, position: fixed, or any positioning styles
- The component should be a simple visual primitive (div, svg, etc.)
- Use only inline styles or basic CSS properties
- No animation logic inside the component (no useCurrentFrame, no interpolate)
- Import only React: import React from 'react';
- The component renders ONLY the visual element, nothing else
- Keep it simple and self-contained
- Return ONLY the component code, no markdown, no explanations

User description: ${userPrompt}

Generate the component code now:`;

  try {
    const output = await runClaudeCLI(fullPrompt);
    const generatedCode = extractCodeBlock(output);

    // Validate the code compiles
    const result = ts.transpileModule(generatedCode, {
      compilerOptions: {
        module: ts.ModuleKind.ESNext,
        target: ts.ScriptTarget.ESNext,
        jsx: ts.JsxEmit.React,
        noEmit: false,
      },
      reportDiagnostics: true,
    });

    if (result.diagnostics && result.diagnostics.length > 0) {
      const errors = result.diagnostics
        .map(d => typeof d.messageText === 'string' ? d.messageText : d.messageText.messageText)
        .join(', ');
      return {
        success: false,
        error: `Generated code has errors: ${errors}`,
      };
    }

    // Write the component file (raw TypeScript)
    await fs.writeFile(componentPath, generatedCode, 'utf-8');

    // Update index.ts to export the new component
    const currentIndex = await fs.readFile(indexPath, 'utf-8');
    const exportLine = `export { ${componentName} } from './${componentName}';\n`;

    if (!currentIndex.includes(exportLine)) {
      const updatedIndex = currentIndex.trimEnd() + '\n' + exportLine;
      await fs.writeFile(indexPath, updatedIndex, 'utf-8');
    }

    // Transpile for client-side evaluation (removes types, converts JSX)
    const transpiledCode = transpileCode(generatedCode);

    return {
      success: true,
      componentName,
      code: transpiledCode,
    };
  } catch (err) {
    const errorMessage = err instanceof Error ? err.message : String(err);
    return {
      success: false,
      error: `Failed to create component: ${errorMessage}`,
    };
  }
}

export async function generateCompositionCode(userPrompt: string): Promise<string> {
  // Get available components from the animations directory
  const animationsDir = path.join(process.cwd(), 'app', 'animations');
  let availableComponents: string[] = [];
  try {
    const files = await fs.readdir(animationsDir);
    availableComponents = files
      .filter(f => f.endsWith('.tsx') && !f.startsWith('index'))
      .map(f => f.replace('.tsx', ''));
  } catch (error) {
    console.warn('Could not read animations directory:', error);
  }

  const componentList = availableComponents.length > 0
    ? availableComponents.join(', ')
    : 'None';

  // Construct the full prompt including system instructions
  const fullPrompt = `Generate a Remotion composition component based on the user's prompt.

Rules:
- Export as default function component
- Use Remotion hooks: useCurrentFrame, useVideoConfig, interpolate, spring, AbsoluteFill, Sequence
- Use only React and Remotion imports (no external dependencies)
- You have access to the following pre-built components: [${componentList}]
- To use a pre-built component, DESTRUCTURE it from the 'Components' object.
  Example: const { ${availableComponents[0] || 'MyComponent'} } = Components;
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
        resolve(transpileCode(cleanedCode));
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
