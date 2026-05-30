import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Trash2, ExternalLink, Clock, Loader2, Globe, GlobeLock } from 'lucide-react';
import { useProjects } from '../hooks/useProjects';

const MyGenerations = () => {
  const navigate = useNavigate();
  const { projects, loading, publishProject, deleteProject } = useProjects();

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
          className="text-center mb-16"
        >
          <h1 className="text-3xl md:text-5xl font-bold mb-4">
            My <span className="bg-clip-text text-transparent bg-linear-to-r from-teal-300 to-cyan-400">Generations</span>
          </h1>
          <p className="text-gray-400 max-w-lg mx-auto text-sm">
            All your AI-generated product videos in one place.
          </p>
        </motion.div>

        {projects.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-gray-500 text-lg">No projects yet</p>
            <button
              onClick={() => navigate('/generate')}
              className="mt-4 text-teal-400 hover:text-teal-300 transition"
            >
              Create your first video →
            </button>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {projects.map((project) => (
              <motion.div
                key={project.id}
                initial={{ y: 40, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                className="rounded-2xl p-5 bg-white/3 border border-white/6 hover:border-teal-500/30 transition group"
              >
                <div className="aspect-video rounded-xl bg-gray-900 mb-4 overflow-hidden flex items-center justify-center border border-white/6">
                  {project.generatedImage ? (
                    <img src={project.generatedImage} alt={project.productName} className="w-full h-full object-cover" />
                  ) : project.isGenerating ? (
                    <Loader2 className="w-6 h-6 animate-spin text-teal-400" />
                  ) : (
                    <p className="text-gray-600 text-xs">No preview</p>
                  )}
                </div>

                <h3 className="font-semibold text-sm truncate">{project.productName || project.name}</h3>
                <p className="text-xs text-gray-500 mt-1 line-clamp-2">{project.productDescription}</p>

                <div className="flex items-center justify-between mt-4 pt-3 border-t border-white/6">
                  <div className="flex items-center gap-1.5 text-xs text-gray-500">
                    <Clock className="w-3 h-3" />
                    {new Date(project.createdAt).toLocaleDateString()}
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => navigate(`/result?id=${project.id}`)}
                      className="text-teal-400 hover:text-teal-300 transition"
                      title="View"
                    >
                      <ExternalLink className="w-4 h-4" />
                    </button>
                    <button
                      onClick={async () => {
                        await publishProject(project.id);
                      }}
                      className={`transition ${project.isPublished ? 'text-green-400 hover:text-green-300' : 'text-gray-500 hover:text-gray-300'}`}
                      title={project.isPublished ? 'Published' : 'Not published'}
                    >
                      {project.isPublished ? <Globe className="w-4 h-4" /> : <GlobeLock className="w-4 h-4" />}
                    </button>
                    <button
                      onClick={async () => {
                        const deleted = await deleteProject(project.id);
                        if (!deleted) console.error('Failed to delete project');
                      }}
                      className="text-rose-400 hover:text-rose-300 transition"
                      title="Delete"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default MyGenerations;
