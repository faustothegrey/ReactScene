'use client';

import { Player } from '@remotion/player';
import { useState } from 'react';
import * as Remotion from 'remotion';
import React from 'react';
import { generateCompositionCode, createCharacterComponent } from '../actions';
import * as Components from '../animations';
import { CharacterGallery } from './CharacterGallery';

export function DynamicCompositionPlayer() {
    const [composition, setComposition] = useState<React.ComponentType | null>(null);
    const [prompt, setPrompt] = useState('A rotating red square');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [generatedCode, setGeneratedCode] = useState<string>('');
    const [mode, setMode] = useState<'scene' | 'character' | 'gallery'>('scene');
    const [componentName, setComponentName] = useState('');
    const [successMessage, setSuccessMessage] = useState<string | null>(null);

    const generateComposition = async () => {
        setLoading(true);
        setError(null);
        setComposition(null);

        try {
            console.log("Generating composition for prompt:", prompt);
            const code = await generateCompositionCode(prompt);
            console.log("Generated code:", code);
            setGeneratedCode(code);

            // Dynamically evaluate the code
            const ComponentModule = evaluateComponent(code, Components);
            setComposition(() => ComponentModule);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to generate composition');
            console.error('Generation error:', err);
        } finally {
            setLoading(false);
        }
    };

    const createCharacter = async () => {
        setLoading(true);
        setError(null);
        setSuccessMessage(null);

        try {
            const result = await createCharacterComponent(prompt, componentName);

            if (result.success) {
                setSuccessMessage(`Character "${result.componentName}" created successfully! It is now shown in the preview.`);
                setPrompt('');
                setComponentName('');

                if (result.code) {
                    setGeneratedCode(result.code);
                    const ComponentModule = evaluateComponent(result.code, Components, result.componentName);
                    setComposition(() => ComponentModule);
                }
            } else {
                setError(result.error || 'Failed to create character');
            }
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to create character');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="space-y-6 w-full max-w-4xl mx-auto">
            <div className="bg-white dark:bg-zinc-800 p-6 rounded-lg shadow-lg border border-zinc-200 dark:border-zinc-700">
                <div className="flex gap-2 mb-4">
                    <button
                        onClick={() => { setMode('scene'); setSuccessMessage(null); }}
                        className={`px-4 py-2 text-sm font-medium rounded-md transition ${mode === 'scene'
                            ? 'bg-blue-600 text-white'
                            : 'bg-zinc-100 dark:bg-zinc-700 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-600'
                            }`}
                    >
                        Generate Scene
                    </button>
                    <button
                        onClick={() => { setMode('character'); setSuccessMessage(null); }}
                        className={`px-4 py-2 text-sm font-medium rounded-md transition ${mode === 'character'
                            ? 'bg-green-600 text-white'
                            : 'bg-zinc-100 dark:bg-zinc-700 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-600'
                            }`}
                    >
                        Create Character
                    </button>
                    <button
                        onClick={() => { setMode('gallery'); setSuccessMessage(null); }}
                        className={`px-4 py-2 text-sm font-medium rounded-md transition ${mode === 'gallery'
                            ? 'bg-purple-600 text-white'
                            : 'bg-zinc-100 dark:bg-zinc-700 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-600'
                            }`}
                    >
                        Gallery
                    </button>
                </div>

                {mode !== 'gallery' && (
                    <>
                        <label className="block text-sm font-medium mb-2 text-zinc-700 dark:text-zinc-300">
                            {mode === 'scene' ? 'Animation Prompt' : 'Character Description'}
                        </label>
                        <div className="flex flex-col gap-3">
                            <input
                                type="text"
                                value={prompt}
                                onChange={(e) => setPrompt(e.target.value)}
                                placeholder={mode === 'scene' ? 'Describe your animation...' : 'Describe your character (e.g., a red dragon with flames)...'}
                                className="flex-1 px-4 py-2 bg-zinc-50 dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 rounded-md focus:ring-2 focus:ring-blue-500 focus:outline-none transition"
                                onKeyDown={(e) => e.key === 'Enter' && (mode === 'scene' ? generateComposition() : createCharacter())}
                            />
                            {mode === 'character' && (
                                <input
                                    type="text"
                                    value={componentName}
                                    onChange={(e) => setComponentName(e.target.value)}
                                    placeholder="Component name (PascalCase, e.g., FireDragon)"
                                    className="flex-1 px-4 py-2 bg-zinc-50 dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 rounded-md focus:ring-2 focus:ring-green-500 focus:outline-none transition"
                                    onKeyDown={(e) => e.key === 'Enter' && createCharacter()}
                                />
                            )}
                            <button
                                onClick={mode === 'scene' ? generateComposition : createCharacter}
                                disabled={loading || !prompt.trim() || (mode === 'character' && !componentName.trim())}
                                className={`px-6 py-2 font-medium rounded-md transition duration-150 ease-in-out whitespace-nowrap text-white ${mode === 'scene'
                                    ? 'bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400'
                                    : 'bg-green-600 hover:bg-green-700 disabled:bg-green-400'
                                    }`}
                            >
                                {loading
                                    ? (mode === 'scene' ? 'Generating...' : 'Creating...')
                                    : (mode === 'scene' ? 'Generate Scene' : 'Create Character')
                                }
                            </button>
                        </div>
                    </>
                )}
            </div>

            {error && (
                <div className="p-4 bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 rounded-lg">
                    {error}
                </div>
            )}

            {successMessage && (
                <div className="p-4 bg-green-50 dark:bg-green-900/30 border border-green-200 dark:border-green-800 text-green-700 dark:text-green-300 rounded-lg">
                    {successMessage}
                </div>
            )}

            {mode === 'gallery' ? (
                <CharacterGallery onSwitchToCreate={() => setMode('character')} />
            ) : composition ? (
                <div className="space-y-4 animate-in fade-in duration-500">
                    <div className="aspect-video rounded-lg overflow-hidden shadow-xl border border-zinc-200 dark:border-zinc-800 bg-black">
                        <Player
                            component={composition}
                            durationInFrames={150}
                            compositionWidth={1920}
                            compositionHeight={1080}
                            fps={30}
                            controls
                            loop
                            style={{ width: '100%', height: '100%' }}
                        />
                    </div>
                </div>
            ) : (
                !loading && !error && mode !== 'gallery' && (
                    <div className="text-center py-12 text-zinc-500 dark:text-zinc-400 border-2 border-dashed border-zinc-200 dark:border-zinc-800 rounded-lg">
                        Enter a prompt to generate an animation
                    </div>
                )
            )}

            {generatedCode && mode !== 'gallery' && (
                <details className="mt-4 group">
                    <summary className="cursor-pointer text-sm font-medium text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200 flex items-center gap-2">
                        <svg className="w-4 h-4 transition-transform group-open:rotate-90" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                        </svg>
                        View Generated Code
                    </summary>
                    <pre className="mt-2 p-4 bg-zinc-100 dark:bg-zinc-900 rounded-lg overflow-x-auto text-xs font-mono text-zinc-800 dark:text-zinc-300 border border-zinc-200 dark:border-zinc-800">
                        <code>{generatedCode}</code>
                    </pre>
                </details>
            )}
        </div>
    );
}

function evaluateComponent(code: string, components: Record<string, any> = {}, componentName?: string): React.ComponentType {
    try {
        let modifiedCode = code;

        // Remove import statements (they are invalid in new Function)
        modifiedCode = modifiedCode.replace(/import\s+.*?from\s+['"].*?['"];?/g, '');

        // Handle export default
        if (modifiedCode.includes('export default function')) {
            modifiedCode = modifiedCode.replace('export default function', 'const Comp = function');
            modifiedCode += '\nreturn Comp;';
        } else if (modifiedCode.includes('export default')) {
            // Handle "export default Name;" or arrow functions
            modifiedCode = modifiedCode.replace('export default', 'return');
        }
        // Handle named export if componentName is provided
        else if (componentName && modifiedCode.includes(`export const ${componentName}`)) {
            modifiedCode = modifiedCode.replace(`export const ${componentName}`, `const ${componentName}`);
            modifiedCode += `\nreturn ${componentName};`;
        }

        const func = new Function('React', 'Remotion', 'Components', `
      const { 
        useCurrentFrame, 
        useVideoConfig, 
        interpolate, 
        spring, 
        Sequence, 
        AbsoluteFill,
        Easing,
        random
      } = Remotion;
      
      ${modifiedCode}
    `);

        const Component = func(React, Remotion, components);

        return Component;
    } catch (err) {
        throw new Error(`Failed to evaluate component: ${err}`);
    }
}
