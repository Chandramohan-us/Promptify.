import React, { useState, useCallback } from 'react';
import { Header } from './components/Header';
import { ImageUploader } from './components/ImageUploader';
import { PromptOutput } from './components/PromptOutput';
import { generatePromptFromImage } from './services/geminiService';
import { StyleSelector } from './components/StyleSelector';

const App: React.FC = () => {
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [selectedStyles, setSelectedStyles] = useState<string[]>([]);
  const [generatedPrompt, setGeneratedPrompt] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleGeneratePrompt = useCallback(async () => {
    if (!imageFile) {
      setError('Please upload an image first.');
      return;
    }

    setIsLoading(true);
    setError(null);
    setGeneratedPrompt('');

    try {
      const prompt = await generatePromptFromImage(imageFile, selectedStyles);
      setGeneratedPrompt(prompt);
    } catch (err: any) {
      console.error(err);
      setError('Failed to generate prompt. Please check the console for details and try again.');
    } finally {
      setIsLoading(false);
    }
  }, [imageFile, selectedStyles]);

  const handleStyleToggle = (style: string) => {
    setSelectedStyles(prev => 
      prev.includes(style) 
        ? prev.filter(s => s !== style) 
        : [...prev, style]
    );
  };

  return (
    <div className="min-h-screen bg-gray-900 text-gray-100 font-sans flex flex-col items-center p-4">
      <div className="w-full max-w-4xl mx-auto">
        <Header />
        <main className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="flex flex-col space-y-6">
            <ImageUploader onFileSelect={setImageFile} />
            <StyleSelector 
              selectedStyles={selectedStyles}
              onStyleToggle={handleStyleToggle}
            />
            <button
              onClick={handleGeneratePrompt}
              disabled={!imageFile || isLoading}
              className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-900 disabled:text-gray-400 disabled:cursor-not-allowed text-white font-bold py-3 px-4 rounded-lg transition-colors duration-300 text-lg shadow-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-opacity-50"
            >
              {isLoading ? 'Generating...' : '✨ Generate Prompt'}
            </button>
          </div>
          <div className="flex flex-col">
            {error && (
              <div className="bg-red-900 border border-red-700 text-red-200 px-4 py-3 rounded-lg mb-4" role="alert">
                <strong className="font-bold">Error: </strong>
                <span className="block sm:inline">{error}</span>
              </div>
            )}
            <PromptOutput prompt={generatedPrompt} isLoading={isLoading} />
          </div>
        </main>
      </div>
    </div>
  );
};

export default App;
