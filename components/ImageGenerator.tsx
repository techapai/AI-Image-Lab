
import React, { useState, useCallback } from 'react';
import { generateImage } from '../services/geminiService';
import { AspectRatio } from '../types';
import { ASPECT_RATIOS } from '../constants';
import Button from './common/Button';
import Select from './common/Select';
import Loader from './common/Loader';
import PromptShortcuts from './common/PromptShortcuts';
import Icon from './common/Icon';

interface ImageGeneratorProps {
    onSwitchToEditor: (imageData: string, mimeType: string) => void;
}

const ImageGenerator: React.FC<ImageGeneratorProps> = ({ onSwitchToEditor }) => {
    const [prompt, setPrompt] = useState<string>('');
    const [aspectRatio, setAspectRatio] = useState<AspectRatio>('1:1');
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [generatedImage, setGeneratedImage] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);

    const handleGenerate = async () => {
        if (!prompt) {
            setError('Please enter a prompt to generate an image.');
            return;
        }
        setIsLoading(true);
        setError(null);
        setGeneratedImage(null);

        try {
            const imageB64 = await generateImage(prompt, aspectRatio);
            setGeneratedImage(imageB64);
        } catch (err: any) {
            setError(err.message);
        } finally {
            setIsLoading(false);
        }
    };

    const handleDownload = useCallback(() => {
        if (!generatedImage) return;
        const link = document.createElement('a');
        link.href = `data:image/png;base64,${generatedImage}`;
        link.download = `generated-image-${Date.now()}.png`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }, [generatedImage]);

    const handleEdit = () => {
        if (generatedImage) {
            onSwitchToEditor(generatedImage, 'image/png');
        }
    };
    
    const addPromptText = (text: string) => {
        setPrompt(p => p ? `${p}, ${text}` : text);
    };

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 p-8 relative">
            {isLoading && <Loader message="Generating your masterpiece..." />}
            <div className="flex flex-col gap-6">
                <h2 className="text-2xl font-bold text-white flex items-center gap-2"><Icon name="generate" />Image Generator</h2>
                <div>
                    <label className="block text-sm font-semibold text-neutral-400 mb-2">Prompt</label>
                    <textarea
                        value={prompt}
                        onChange={(e) => setPrompt(e.target.value)}
                        placeholder="e.g., A photorealistic image of a futuristic cyborg cat"
                        className="w-full h-40 bg-slate-800 border border-slate-600 text-neutral-200 rounded-lg p-3 focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 transition-colors duration-200 resize-none"
                    />
                </div>
                <PromptShortcuts onSelect={addPromptText} />
                <Select
                    label="Aspect Ratio"
                    value={aspectRatio}
                    onChange={(e) => setAspectRatio(e.target.value as AspectRatio)}
                >
                    {ASPECT_RATIOS.map(ratio => (
                        <option key={ratio.value} value={ratio.value}>{ratio.label}</option>
                    ))}
                </Select>
                <Button onClick={handleGenerate} disabled={isLoading || !prompt}>
                    <Icon name="generate" />
                    Generate Image
                </Button>
                {error && <p className="text-red-400 text-sm mt-2">{error}</p>}
            </div>
            <div className="flex flex-col items-center justify-center">
                 <div className="w-full max-w-lg aspect-square bg-slate-800/50 border-2 border-dashed border-slate-600 rounded-lg flex items-center justify-center overflow-hidden">
                    {generatedImage ? (
                        <img src={`data:image/png;base64,${generatedImage}`} alt="Generated" className="w-full h-full object-contain" />
                    ) : (
                        <div className="text-center text-neutral-500 p-4">
                            <Icon name="image" className="w-16 h-16 mx-auto mb-4" />
                            <p className="font-semibold">Your generated image will appear here.</p>
                            <p className="text-sm">Enter a prompt and click "Generate".</p>
                        </div>
                    )}
                </div>
                {generatedImage && (
                    <div className="flex gap-4 mt-6">
                        <Button onClick={handleDownload} variant="secondary">
                            <Icon name="download" />
                            Download
                        </Button>
                        <Button onClick={handleEdit}>
                            <Icon name="edit" />
                            Edit in Editor
                        </Button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ImageGenerator;
