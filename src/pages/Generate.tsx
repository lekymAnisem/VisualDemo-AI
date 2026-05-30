import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Upload, ImageIcon, Monitor, Smartphone, Square, User, Sparkles, Loader2 } from 'lucide-react';
import { useUser } from '@clerk/react';
import { PrimaryButton } from '../components/Buttons';
import { useProjects } from '../hooks/useProjects';
import { useUserCredits } from '../components/UserCreditsContext';

const aspectOptions = [
  { value: '16:9', label: 'Landscape', icon: <Monitor className="w-4 h-4" /> },
  { value: '9:16', label: 'Portrait', icon: <Smartphone className="w-4 h-4" /> },
  { value: '1:1', label: 'Square', icon: <Square className="w-4 h-4" /> },
];

const Generate = () => {
  const navigate = useNavigate();
  const { user } = useUser();
  const { createProject } = useProjects();
  const { refresh: refreshCredits } = useUserCredits();
  const [saving, setSaving] = useState(false);
  const [creditError, setCreditError] = useState('');
  const [productName, setProductName] = useState('');
  const [productDesc, setProductDesc] = useState('');
  const [userPrompt, setUserPrompt] = useState('');
  const [aspectRatio, setAspectRatio] = useState('16:9');
  const [productImages, setProductImages] = useState<string[]>([]);
  const [modelImage, setModelImage] = useState<string | null>(null);

  const handleProductImages = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;
    Array.from(files).forEach((file) => {
      const reader = new FileReader();
      reader.onload = () => {
        const result = reader.result
        if (typeof result === 'string') {
          setProductImages((prev) => [...prev, result]);
        }
      };
      reader.readAsDataURL(file);
    });
  };

  const handleModelImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setModelImage(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const removeProductImage = (index: number) => {
    setProductImages((prev) => prev.filter((_, i) => i !== index));
  };

  const handleGenerate = async () => {
    if (!user) return;
    setCreditError('');
    setSaving(true);
    try {
      const project = await createProject({
        name: productName || 'Untitled',
        productName,
        productDescription: productDesc,
        userPrompt,
        aspectRatio,
        uploadedImages: [...productImages, ...(modelImage ? [modelImage] : [])],
      } as any);
      refreshCredits();
      if (project) {
        navigate(`/result?id=${project.id}`);
      } else {
        navigate('/result');
      }
    } catch (err: any) {
      const msg = err?.message || '';
      if (msg.toLowerCase().includes('credit') || msg.toLowerCase().includes('insufficient')) {
        setCreditError(msg);
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="pt-32 pb-20">
      <div className="max-w-4xl mx-auto px-4">
        <motion.div
          initial={{ y: 60, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ type: "spring", stiffness: 250, damping: 70, mass: 1 }}
          className="text-center mb-16"
        >
          <p className="text-sm font-medium text-teal-400 uppercase tracking-wide mb-3">
            AI Creation
          </p>
          <h1 className="text-3xl md:text-5xl font-bold mb-4">
            Create your <br />
            <span className="bg-clip-text text-transparent bg-linear-to-r from-teal-300 to-cyan-400">
              AI generated scene
            </span>
          </h1>
          <p className="text-gray-400 max-w-lg mx-auto text-sm">
            Upload your product and model photos, write a prompt, and let AI combine them into a stunning scene.
          </p>
        </motion.div>

        <motion.div
          initial={{ y: 40, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.1 }}
          className="space-y-6"
        >
          <div className="rounded-2xl p-6 bg-white/3 border border-white/6">
            <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <ImageIcon className="w-5 h-5 text-teal-400" />
              Product Images
            </h2>
            <label className="flex flex-col items-center justify-center border-2 border-dashed border-white/10 rounded-xl p-8 cursor-pointer hover:border-teal-500/50 transition-colors">
              <Upload className="w-8 h-8 text-teal-400 mb-3" />
              <span className="text-sm text-gray-300 mb-1">Click to upload product images</span>
              <span className="text-xs text-gray-500">PNG, JPG, WEBP</span>
              <input type="file" multiple accept="image/*" onChange={handleProductImages} className="hidden" />
            </label>
            {productImages.length > 0 && (
              <div className="flex flex-wrap gap-3 mt-4">
                {productImages.map((src, i) => (
                  <div key={i} className="relative group">
                    <img src={src} alt={`Product ${i}`} className="w-20 h-20 object-cover rounded-lg border border-white/6" />
                    <button onClick={() => removeProductImage(i)} className="absolute -top-2 -right-2 w-5 h-5 bg-rose-500 rounded-full text-xs flex items-center justify-center opacity-0 group-hover:opacity-100 transition">×</button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-2xl p-6 bg-white/3 border border-white/6">
            <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <User className="w-5 h-5 text-teal-400" />
              Model Image
            </h2>
            {modelImage ? (
              <div className="relative inline-block group">
                <img src={modelImage} alt="Model" className="w-32 h-40 object-cover rounded-xl border border-white/6" />
                <button onClick={() => setModelImage(null)} className="absolute -top-2 -right-2 w-5 h-5 bg-rose-500 rounded-full text-xs flex items-center justify-center opacity-0 group-hover:opacity-100 transition">×</button>
              </div>
            ) : (
              <label className="flex flex-col items-center justify-center border-2 border-dashed border-white/10 rounded-xl p-8 cursor-pointer hover:border-teal-500/50 transition-colors">
                <User className="w-8 h-8 text-teal-400 mb-3" />
                <span className="text-sm text-gray-300 mb-1">Upload a model photo</span>
                <span className="text-xs text-gray-500">Optional</span>
                <input type="file" accept="image/*" onChange={handleModelImage} className="hidden" />
              </label>
            )}
          </div>

          <div className="rounded-2xl p-6 bg-white/3 border border-white/6">
            <h2 className="text-lg font-semibold mb-4">Scene Details</h2>
            <div className="space-y-4">
              <div>
                <label className="text-sm text-gray-400 mb-1 block">Product Name</label>
                <input type="text" value={productName} onChange={(e) => setProductName(e.target.value)} placeholder="e.g. Wireless Bluetooth Headphones" className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm outline-none focus:border-teal-500/50 transition" />
              </div>
              <div>
                <label className="text-sm text-gray-400 mb-1 block">Product Description</label>
                <textarea value={productDesc} onChange={(e) => setProductDesc(e.target.value)} placeholder="Describe your product..." rows={3} className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm outline-none focus:border-teal-500/50 transition resize-none" />
              </div>
              <div>
                <label className="text-sm text-gray-400 mb-1 block">Scene Prompt</label>
                <textarea value={userPrompt} onChange={(e) => setUserPrompt(e.target.value)} placeholder="Describe the scene — e.g. 'A woman wearing the headphones in a modern city street, golden hour lighting, cinematic'." rows={4} className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm outline-none focus:border-teal-500/50 transition resize-none" />
              </div>
            </div>
          </div>

          <div className="rounded-2xl p-6 bg-white/3 border border-white/6">
            <h2 className="text-lg font-semibold mb-4">Aspect Ratio</h2>
            <div className="flex gap-3">
              {aspectOptions.map((opt) => (
                <button key={opt.value} onClick={() => setAspectRatio(opt.value)} className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm border transition ${aspectRatio === opt.value ? 'bg-teal-900/30 border-teal-500/50 text-teal-300' : 'bg-white/5 border-white/10 text-gray-400 hover:border-white/20'}`}>
                  {opt.icon}
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {creditError && (
            <div className="p-4 rounded-xl bg-rose-900/20 border border-rose-500/30 text-rose-300 text-sm text-center">{creditError}</div>
          )}
          <PrimaryButton onClick={handleGenerate} disabled={saving} className="w-full py-3 text-base gap-2">
            {saving ? <><Loader2 className="w-4 h-4 animate-spin" /> Creating Scene...</> : <><Sparkles className="w-4 h-4" /> Create Scene</>}
          </PrimaryButton>
        </motion.div>
      </div>
    </div>
  );
};

export default Generate;
