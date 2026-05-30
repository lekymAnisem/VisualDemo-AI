import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Upload, Sparkles, ImageIcon, Loader2, Wand2 } from 'lucide-react';
import { useUser, useSession } from '@clerk/react';
import { PrimaryButton } from '../components/Buttons';
import { useUserCredits } from '../components/UserCreditsContext';

const API = import.meta.env.VITE_API_URL || '/api';

const ImageCreate = () => {
  const navigate = useNavigate();
  const { user } = useUser();
  const { session } = useSession();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [activeTab, setActiveTab] = useState<'text-to-image' | 'image-to-image'>('text-to-image');
  const [prompt, setPrompt] = useState('');
  const [sourceImage, setSourceImage] = useState<string | null>(null);
  const [generating, setGenerating] = useState(false);
  const [resultImage, setResultImage] = useState<string | null>(null);
  const [error, setError] = useState('');
  const { refresh: refreshCredits } = useUserCredits();

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setSourceImage(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleGenerate = async () => {
    if (!user || !prompt) return;
    setError('');
    setResultImage(null);
    setGenerating(true);
    try {
      const token = await session?.getToken();
      const res = await fetch(`${API}/generate/image`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          prompt,
          image: activeTab === 'image-to-image' ? sourceImage : undefined,
        }),
      });
      let data: any;
      const text = await res.text();
      try {
        data = JSON.parse(text);
      } catch {
        setError(`Server returned ${res.status}: ${text.slice(0, 200)}`);
        return;
      }
      if (!res.ok) {
        setError(data.message || 'Generation failed');
        return;
      }
      if (data.project?.id) {
        refreshCredits();
        navigate(`/result?id=${data.project.id}`);
        return;
      }
      setResultImage(data.imageUrl);
      refreshCredits();
    } catch (err: any) {
      setError(err?.message || 'Something went wrong');
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="pt-32 pb-20">
      <div className="max-w-6xl mx-auto px-4">
        <motion.div
          initial={{ y: 60, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="text-center mb-16"
        >
          <p className="text-sm font-medium text-teal-400 uppercase tracking-wide mb-3">
            Google Gemini AI
          </p>
          <h1 className="text-3xl md:text-5xl font-bold mb-4">
            AI <span className="bg-clip-text text-transparent bg-linear-to-r from-teal-300 to-cyan-400">Image Creation</span>
          </h1>
          <p className="text-gray-400 max-w-lg mx-auto text-sm">
            Generate stunning images from text prompts or edit existing images with AI.
          </p>
        </motion.div>

        <div className="max-w-3xl mx-auto">
          <div className="flex gap-2 mb-8 bg-white/3 rounded-2xl p-1.5 border border-white/6">
            {(['text-to-image', 'image-to-image'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`flex-1 py-3 px-4 rounded-xl text-sm font-medium transition ${
                  activeTab === tab
                    ? 'bg-teal-900/30 text-teal-300 border border-teal-500/30'
                    : 'text-gray-400 hover:text-gray-200'
                }`}
              >
                {tab === 'text-to-image' ? 'Text to Image' : 'Image to Image'}
              </button>
            ))}
          </div>

          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-2xl p-6 bg-white/3 border border-white/6 space-y-5"
          >
            {activeTab === 'image-to-image' && (
              <div>
                <label className="text-sm text-gray-400 mb-2 block">Source Image</label>
                {sourceImage ? (
                  <div className="relative inline-block group">
                    <img src={sourceImage} alt="Source" className="w-40 h-40 object-cover rounded-xl border border-white/6" />
                    <button
                      onClick={() => setSourceImage(null)}
                      className="absolute -top-2 -right-2 w-5 h-5 bg-rose-500 rounded-full text-xs flex items-center justify-center opacity-0 group-hover:opacity-100 transition"
                    >
                      ×
                    </button>
                  </div>
                ) : (
                  <label className="flex flex-col items-center justify-center border-2 border-dashed border-white/10 rounded-xl p-8 cursor-pointer hover:border-teal-500/50 transition-colors">
                    <Upload className="w-8 h-8 text-teal-400 mb-3" />
                    <span className="text-sm text-gray-300">Upload an image to edit</span>
                    <input ref={fileInputRef} type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                  </label>
                )}
              </div>
            )}

            <div>
              <label className="text-sm text-gray-400 mb-2 block">
                {activeTab === 'text-to-image' ? 'Describe the image you want to create' : 'Describe how to edit the image'}
              </label>
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder={
                  activeTab === 'text-to-image'
                    ? 'e.g. A cinematic product shot of wireless headphones on a marble surface, dramatic lighting, 4K'
                    : 'e.g. Change the background to a sunset beach scene, keep the product intact'
                }
                rows={4}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm outline-none focus:border-teal-500/50 transition resize-none"
              />
            </div>

            {error && (
              <div className="p-4 rounded-xl bg-rose-900/20 border border-rose-500/30 text-rose-300 text-sm text-center">
                {error}
              </div>
            )}

            <PrimaryButton
              onClick={handleGenerate}
              disabled={generating || !prompt || (activeTab === 'image-to-image' && !sourceImage)}
              className="w-full py-3 text-base gap-2"
            >
              {generating ? (
                <>Generating... <Loader2 className="w-4 h-4 animate-spin" /></>
              ) : (
                <>{activeTab === 'text-to-image' ? 'Generate Image' : 'Edit Image'} <Sparkles className="w-4 h-4" /></>
              )}
            </PrimaryButton>
          </motion.div>

          {resultImage && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-8 rounded-2xl p-6 bg-white/3 border border-white/6"
            >
              <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <ImageIcon className="w-5 h-5 text-teal-400" />
                Result
              </h2>
              <div className="rounded-xl overflow-hidden border border-white/6">
                <img src={resultImage} alt="Generated" className="w-full max-h-[500px] object-contain bg-gray-900" />
              </div>
              <a
                href={resultImage}
                download
                className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-white/5 border border-white/10 text-sm text-gray-300 hover:border-white/20 transition"
              >
                <Wand2 className="w-4 h-4" />
                Download Image
              </a>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ImageCreate;
