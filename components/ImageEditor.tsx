
import React, { useState, useEffect, useCallback } from 'react';
import { editImage } from '../services/geminiService';
import Button from './common/Button';
import Loader from './common/Loader';
import PromptShortcuts from './common/PromptShortcuts';
import Icon from './common/Icon';

interface ImageEditorProps {
    initialImage: string | null;
    initialMimeType: string | null;
}

const ImageEditor: React.FC<ImageEditorProps> = ({ initialImage, initialMimeType }) => {
    const [prompt, setPrompt] = useState<string>('');
    const [originalImage, setOriginalImage] = useState<{ data: string; mimeType: string } | null>(null);
    const [editedImage, setEditedImage] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (initialImage && initialMimeType) {
            setOriginalImage({ data: initialImage, mimeType: initialMimeType });
            setEditedImage(null); // Clear previous edit when a new image is passed
        }
    }, [initialImage, initialMimeType]);

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                const base64String = (reader.result as string).split(',')[1];
                setOriginalImage({ data: base64String, mimeType: file.type });
                setEditedImage(null);
            };
            reader.readAsDataURL(file);
            event.target.value = ''; // Reset input
        }
    };

    const handleEdit = async () => {
        if (!prompt || !originalImage) {
            setError('Please provide an image and a modification prompt.');
            return;
        }
        setIsLoading(true);
        setError(null);
        setEditedImage(null);

        try {
            const result = await editImage(prompt, originalImage.data, originalImage.mimeType);
            if (result.image) {
                setEditedImage(result.image);
            } else {
                setError('The model did not return an image. It might have responded with text only.');
            }
        } catch (err: any) {
            setError(err.message);
        } finally {
            setIsLoading(false);
        }
    };
    
    const handleDownload = useCallback(() => {
        if (!editedImage) return;
        const link = document.createElement('a');
        link.href = `data:image/png;base64,${editedImage}`;
        link.download = `edited-image-${Date.now()}.png`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }, [editedImage]);

    const addPromptText = (text: string) => {
        setPrompt(p => p ? `${p}, ${text}` : text);
    };

    const ImagePlaceholder = ({ onUploadClick }: { onUploadClick: () => void }) => (
        <div className="w-full aspect-square bg-slate-800/50 border-2 border-dashed border-slate-600 rounded-lg flex flex-col items-center justify-center text-neutral-400">
            <Icon name="upload" className="w-12 h-12 mb-4" />
            <p className="font-semibold">Upload an Image to Edit</p>
            <p className="text-sm">or pass one from the generator</p>
            <Button variant="secondary" className="mt-4" onClick={onUploadClick}>
                Choose File
            </Button>
        </div>
    );

    return (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 p-8 relative">
            {isLoading && <Loader message="Applying edits..." />}
            <div className="md:col-span-1 flex flex-col gap-6">
                <h2 className="text-2xl font-bold text-white flex items-center gap-2"><Icon name="edit" />Image Editor</h2>
                 <div>
                    <label className="block text-sm font-semibold text-neutral-400 mb-2">Modification Prompt</label>
                    <textarea
                        value={prompt}
                        onChange={(e) => setPrompt(e.target.value)}
                        placeholder="e.g., add a futuristic city in the background"
                        className="w-full h-32 bg-slate-800 border border-slate-600 text-neutral-200 rounded-lg p-3 focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 transition-colors duration-200 resize-none"
                    />
                </div>
                <PromptShortcuts onSelect={addPromptText} />
                <Button onClick={handleEdit} disabled={isLoading || !originalImage || !prompt}>
                    <Icon name="wand" />
                    Apply Edits
                </Button>
                 {error && <p className="text-red-400 text-sm mt-2">{error}</p>}
            </div>

            <div className="md:col-span-2 grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="flex flex-col items-center gap-2">
                    <h3 className="text-lg font-semibold text-neutral-300">Original</h3>
                    <div className="w-full relative">
                        {originalImage ? (
                            <img src={`data:${originalImage.mimeType};base64,${originalImage.data}`} alt="Original" className="w-full rounded-lg shadow-lg" />
                        ) : (
                           <ImagePlaceholder onUploadClick={() => document.getElementById('file-upload')?.click()} />
                        )}
                        <input type="file" id="file-upload" className="hidden" accept="image/png, image/jpeg, image/webp" onChange={handleFileChange} />
                    </div>
                </div>
                <div className="flex flex-col items-center gap-2">
                    <h3 className="text-lg font-semibold text-neutral-300">Edited</h3>
                    <div className="w-full aspect-square bg-slate-800/50 border-2 border-dashed border-slate-600 rounded-lg flex items-center justify-center">
                       {editedImage ? (
                            <img src={`data:image/png;base64,${editedImage}`} alt="Edited" className="w-full rounded-lg shadow-lg" />
                        ) : (
                            <div className="text-neutral-500 text-center">
                                <Icon name="wand" className="w-12 h-12 mx-auto mb-2" />
                                Your edited image will appear here.
                            </div>
                        )}
                    </div>
                    {editedImage && (
                        <Button onClick={handleDownload} variant="secondary" className="mt-4 w-full">
                            <Icon name="download" />
                            Download Edited Image
                        </Button>
                    )}
                </div>
            </div>
        </div>
    );
};

export default ImageEditor;
