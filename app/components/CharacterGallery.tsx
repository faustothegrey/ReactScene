'use client';

import React, { useEffect, useState } from 'react';
import { getCharacters, CharacterInfo } from '../actions';

interface CharacterCardProps {
  name: string;
  code: string;
}

function evaluateCharacterComponent(code: string, componentName: string): React.ComponentType | null {
  try {
    let modifiedCode = code;

    // Remove import statements
    modifiedCode = modifiedCode.replace(/import\s+.*?from\s+['"].*?['"];?/g, '');

    // Handle named export
    if (modifiedCode.includes(`export const ${componentName}`)) {
      modifiedCode = modifiedCode.replace(`export const ${componentName}`, `const ${componentName}`);
      modifiedCode += `\nreturn ${componentName};`;
    }

    const func = new Function('React', modifiedCode);
    return func(React);
  } catch (err) {
    console.error(`Failed to evaluate ${componentName}:`, err);
    return null;
  }
}

function CharacterCard({ name, code }: CharacterCardProps) {
  const [Component, setComponent] = useState<React.ComponentType | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    try {
      const EvaluatedComponent = evaluateCharacterComponent(code, name);
      if (EvaluatedComponent) {
        setComponent(() => EvaluatedComponent);
      } else {
        setError('Failed to load component');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    }
  }, [code, name]);

  return (
    <div className="bg-white dark:bg-zinc-800 rounded-lg border border-zinc-200 dark:border-zinc-700 overflow-hidden shadow-sm hover:shadow-md transition-shadow">
      <div className="aspect-square bg-zinc-50 dark:bg-zinc-900 flex items-center justify-center overflow-hidden">
        {error ? (
          <div className="text-red-500 text-xs text-center p-2">{error}</div>
        ) : Component ? (
          <div className="transform scale-75">
            <Component />
          </div>
        ) : (
          <div className="text-zinc-400 text-sm">Loading...</div>
        )}
      </div>
      <div className="p-3 border-t border-zinc-200 dark:border-zinc-700">
        <p className="text-sm font-medium text-zinc-700 dark:text-zinc-300 truncate">
          {name}
        </p>
      </div>
    </div>
  );
}

interface CharacterGalleryProps {
  onSwitchToCreate: () => void;
}

export function CharacterGallery({ onSwitchToCreate }: CharacterGalleryProps) {
  const [characters, setCharacters] = useState<CharacterInfo[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadCharacters() {
      setLoading(true);
      try {
        const chars = await getCharacters();
        setCharacters(chars);
      } catch (err) {
        console.error('Failed to load characters:', err);
      } finally {
        setLoading(false);
      }
    }
    loadCharacters();
  }, []);

  if (loading) {
    return (
      <div className="text-center py-12 text-zinc-500 dark:text-zinc-400">
        Loading characters...
      </div>
    );
  }

  if (characters.length === 0) {
    return (
      <div className="text-center py-12 border-2 border-dashed border-zinc-200 dark:border-zinc-800 rounded-lg">
        <p className="text-zinc-500 dark:text-zinc-400 mb-4">
          No characters found. Create one!
        </p>
        <button
          onClick={onSwitchToCreate}
          className="px-4 py-2 bg-green-600 text-white font-medium rounded-md hover:bg-green-700 transition"
        >
          Create Character
        </button>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
      {characters.map((char) => (
        <CharacterCard key={char.name} name={char.name} code={char.code} />
      ))}
    </div>
  );
}
