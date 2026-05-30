import { useState, useMemo, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Clock, Download, Loader2, ImageIcon, Globe, GlobeLock, Video } from 'lucide-react';
import { useProjects } from '../hooks/useProjects';

const Result = () => {
  const [searchParams] = useSearchParams();
  const projectId = searchParams.get('id');
  const { projects, loading: projectsLoading, getProject, publishProject, generateVideoFromImage } = useProjects();
  const [singleProject, setSingleProject] = useState<any>(null);
  const [singleLoading, setSingleLoading] = useState(false);
  const [generatingVideoId, setGeneratingVideoId] = useState<string | null>(null);

  useEffect(() => {
    if (projectId) {
      setSingleLoading(true);
      getProject(projectId).then((p) => {
        setSingleProject(p);
        setSingleLoading(false);
      });
    }
  }, [projectId]);

  const loading = projectId ? singleLoading : projectsLoading;
  const displayProjects = projectId
    ? (singleProject ? [singleProject] : [])
    : projects;

  const generations = useMemo(() => {
    return displayProjects.filter((g: any) => !g?.isGenerating);
  }, [displayProjects]);

  const formatDate = (date: string) => {
    if (!date) return '';
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const handleGenerateVideo = useCallback(async (gen: any) => {
    setGeneratingVideoId(gen.id);
    try {
      const updated = await generateVideoFromImage(gen.id);
      if (updated) {
        setSingleProject(updated);
      }
    } catch {
      // error handled by hook
    } finally {
      setGeneratingVideoId(null);
    }
  }, [generateVideoFromImage]);

  if (loading) {
    return (
      <div className="pt-32 pb-20 flex items-center justify-center min-h-[60vh]">
        <Loader2 className="w-8 h-8 animate-spin text-teal-400" />
      </div>
    );
  }

  return (
    <div className="pt-32 pb-20">
      <div className="max-w-6xl mx-auto px-4">
        <motion.div
          initial={{ y: 60, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ type: "spring", stiffness: 250, damping: 70, mass: 1 }}
          className="text-center mb-12"
        >
          <p className="text-sm font-medium text-teal-400 uppercase tracking-wide mb-3">My Generations</p>
          <h1 className="text-3xl md:text-5xl font-bold mb-4">
            Your <span className="bg-clip-text text-transparent bg-linear-to-r from-teal-300 to-cyan-400">generated content</span>
          </h1>
          <p className="text-gray-400 text-sm">{generations.length} generation{generations.length !== 1 ? 's' : ''}</p>
        </motion.div>

        {generations.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-gray-500">No generations yet.</p>
          </div>
        ) : (
          <div className="space-y-8">
            {generations.map((gen, i) => {
              const hasVideo = !!gen.generatedVideo;
              const hasImage = !!gen.generatedImage;
              const isGeneratingVideo = generatingVideoId === gen.id;
              const isSingleView = !!projectId;
              return (
                <motion.div
                  key={gen.id}
                  initial={{ y: 60, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.05 * i }}
                  className="rounded-2xl bg-white/3 border border-white/6 overflow-hidden"
                >
                  <div className={`flex flex-col ${isSingleView ? '' : 'md:flex-row'}`}>
                    <div className={`relative ${gen.aspectRatio === '9:16' ? 'aspect-[9/16]' : gen.aspectRatio === '1:1' ? 'aspect-square' : 'aspect-video'} ${isSingleView ? 'w-full max-h-[70vh]' : 'md:w-64 shrink-0'} bg-gray-900 flex items-center justify-center`}>
                      {hasVideo ? (
                        <video src={gen.generatedVideo} controls className="w-full h-full object-contain" />
                      ) : hasImage ? (
                        <img src={gen.generatedImage} alt={gen.productName} className="w-full h-full object-contain" />
                      ) : (
                        <div className="flex flex-col items-center justify-center text-gray-500">
                          <ImageIcon className="w-8 h-8 mb-2" />
                          {gen.isGenerating ? <Loader2 className="w-6 h-6 animate-spin text-teal-400" /> : <span className="text-xs">No media</span>}
                        </div>
                      )}
                    </div>

                    <div className="flex-1 p-6">
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <h3 className="text-lg font-semibold">{gen.productName}</h3>
                          <p className="text-sm text-gray-400 mt-0.5">{gen.productDescription}</p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <span className="flex items-center gap-1 text-xs text-gray-500 bg-white/5 px-2.5 py-1 rounded-full">
                            {gen.aspectRatio}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 mt-3 text-xs text-gray-500">
                        <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> {formatDate(gen.createdAt)}</span>
                        {hasVideo && <span className="text-teal-400">Video ✓</span>}
                        {hasImage && !hasVideo && <span className="text-cyan-400">Image</span>}
                      </div>

                      {gen.userPrompt && (
                        <p className="text-xs text-gray-400 mt-3 p-3 rounded-xl bg-white/5 border border-white/6">
                          "{gen.userPrompt}"
                        </p>
                      )}

                      <div className="flex flex-wrap items-center gap-2 mt-4">
                        {hasImage && (
                          <a href={gen.generatedImage} download className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-xs text-gray-300 hover:border-white/20 transition">
                            <Download className="w-3.5 h-3.5" /> Download Image
                          </a>
                        )}
                        {hasVideo && (
                          <a href={gen.generatedVideo} download className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-xs text-gray-300 hover:border-white/20 transition">
                            <Download className="w-3.5 h-3.5" /> Download Video
                          </a>
                        )}
                        {hasImage && !hasVideo && (
                          <button
                            onClick={() => handleGenerateVideo(gen)}
                            disabled={isGeneratingVideo}
                            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-teal-900/30 border border-teal-500/40 text-xs text-teal-300 hover:bg-teal-900/40 transition disabled:opacity-50"
                          >
                            {isGeneratingVideo ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Video className="w-3.5 h-3.5" />}
                            {isGeneratingVideo ? 'Generating Video...' : 'Generate Video'}
                          </button>
                        )}
                        <button
                          onClick={async () => {
                            const updated = await publishProject(gen.id);
                            if (updated && projectId) setSingleProject(updated);
                          }}
                          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs transition ${
                            gen.isPublished ? 'bg-green-900/20 border-green-500/30 text-green-400 hover:bg-green-900/30' : 'bg-white/5 border-white/10 text-gray-400 hover:border-white/20'
                          }`}
                        >
                          {gen.isPublished ? <Globe className="w-3.5 h-3.5" /> : <GlobeLock className="w-3.5 h-3.5" />}
                          {gen.isPublished ? 'Published' : 'Publish'}
                        </button>
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default Result;
