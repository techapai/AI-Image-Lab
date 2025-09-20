
import React, { useState, useCallback } from 'react';
import ImageGenerator from './components/ImageGenerator';
import ImageEditor from './components/ImageEditor';
import ParticleBackground from './components/ParticleBackground';
import { ModuleType } from './types';
import Icon from './components/common/Icon';

const App: React.FC = () => {
    const [activeModule, setActiveModule] = useState<ModuleType>('generator');
    const [imageForEditing, setImageForEditing] = useState<string | null>(null);
    const [mimeTypeForEditing, setMimeTypeForEditing] = useState<string | null>(null);

    const handleSwitchToEditor = useCallback((imageData: string, mimeType: string) => {
        setImageForEditing(imageData);
        setMimeTypeForEditing(mimeType);
        setActiveModule('editor');
    }, []);

    const TabButton = ({ module, children }: { module: ModuleType, children: React.ReactNode }) => (
        <button
            onClick={() => setActiveModule(module)}
            className={`px-6 py-3 font-semibold rounded-t-lg transition-colors duration-300 flex items-center gap-2
            ${activeModule === module 
                ? 'bg-slate-800/50 backdrop-blur-md text-cyan-400 border-b-2 border-cyan-400' 
                : 'text-neutral-400 hover:text-white'
            }`}
        >
            {children}
        </button>
    );

    return (
        <div className="min-h-screen bg-slate-900 text-white font-sans">
            <ParticleBackground />
            <main className="container mx-auto px-4 py-8 relative z-10">
                <header className="text-center mb-8">
                    <h1 className="text-4xl md:text-5xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 to-blue-500">
                        AI Image Lab
                    </h1>
                    <p className="text-neutral-400 mt-2">Create and modify images with the power of generative AI.</p>
                </header>

                <div className="max-w-7xl mx-auto">
                    <div className="flex border-b border-slate-700">
                        <TabButton module="generator">
                            <Icon name="generate" /> Generator
                        </TabButton>
                        <TabButton module="editor">
                            <Icon name="edit" /> Editor
                        </TabButton>
                    </div>

                    <div className="bg-slate-800/50 backdrop-blur-md border border-slate-700/50 rounded-b-xl rounded-tr-xl shadow-2xl shadow-black/20">
                        {activeModule === 'generator' && <ImageGenerator onSwitchToEditor={handleSwitchToEditor} />}
                        {activeModule === 'editor' && <ImageEditor initialImage={imageForEditing} initialMimeType={mimeTypeForEditing}/>}
                    </div>
                </div>
            </main>
        </div>
    );
};

export default App;
