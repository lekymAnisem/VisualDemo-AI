import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Users, Video, Heart, ExternalLink, Loader2 } from 'lucide-react';
import { PrimaryButton } from '../components/Buttons';
import type { Project } from '../hooks/useProjects';

const stats = [
  { label: 'Active Creators', value: '12,400+', icon: <Users className="w-5 h-5" /> },
  { label: 'Videos Generated', value: '85,000+', icon: <Video className="w-5 h-5" /> },
  { label: 'Community Likes', value: '240,000+', icon: <Heart className="w-5 h-5" /> },
];

const API = import.meta.env.VITE_API_URL || '/api';

const Community = () => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${API}/projects/community`)
      .then((res) => res.json())
      .then((data) => setProjects(Array.isArray(data) ? data : []))
      .catch(() => setProjects([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="pt-32 pb-20">
      <div className="max-w-6xl mx-auto px-4">
        <motion.div
          initial={{ y: 60, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ type: "spring", stiffness: 250, damping: 70, mass: 1 }}
          className="text-center mb-16"
        >
          <p className="text-sm font-medium text-teal-400 uppercase tracking-wide mb-3">
            Community
          </p>
          <h1 className="text-3xl md:text-5xl font-bold mb-4">
            Join thousands of <br />
            <span className="bg-clip-text text-transparent bg-linear-to-r from-teal-300 to-cyan-400">
              AI creators worldwide
            </span>
          </h1>
          <p className="text-gray-400 max-w-lg mx-auto text-sm">
            Share your creations, get inspired, and connect with fellow creators pushing the boundaries of AI video.
          </p>
        </motion.div>

        <div className="grid md:grid-cols-3 gap-4 mb-16">
          {stats.map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ y: 60, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ type: "spring", stiffness: 250, damping: 70, mass: 1, delay: 0.1 + i * 0.1 }}
              className="rounded-xl p-5 bg-white/3 border border-white/6 flex items-center gap-4"
            >
              <div className="w-10 h-10 rounded-lg bg-teal-900/20 flex items-center justify-center shrink-0">
                {stat.icon}
              </div>
              <div>
                <p className="text-xl font-bold">{stat.value}</p>
                <p className="text-xs text-gray-400">{stat.label}</p>
              </div>
            </motion.div>
          ))}
        </div>

        <h2 className="text-xl font-semibold mb-6">Latest community creations</h2>
        {loading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-teal-400" />
          </div>
        ) : projects.length === 0 ? (
          <p className="text-center text-gray-500 py-20">No published creations yet. Be the first!</p>
        ) : (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {projects.map((project, i) => (
            <motion.div
              key={project.id}
              initial={{ y: 60, opacity: 0 }}
              whileInView={{ y: 0, opacity: 1 }}
              viewport={{ once: true }}
              transition={{ type: "spring", stiffness: 250, damping: 70, mass: 1, delay: 0.05 * i }}
              className="group relative rounded-xl overflow-hidden border border-white/6 bg-white/3"
            >
              <div className={`relative ${
                project.aspectRatio === '9:16' ? 'aspect-[9/16]' :
                project.aspectRatio === '1:1' ? 'aspect-square' : 'aspect-video'
              }`}>
                <img
                  src={project.generatedImage}
                  alt={project.productName}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-end p-3">
                  <p className="text-sm font-medium">{project.productName}</p>
                </div>
              </div>
              <div className="p-2.5 flex items-center justify-between">
                <span className="text-xs text-gray-400 truncate">{project.name}</span>
                <button className="text-gray-500 hover:text-teal-400 transition">
                  <ExternalLink className="w-3.5 h-3.5" />
                </button>
              </div>
            </motion.div>
          ))}
        </div>
        )}

        <motion.div
          initial={{ y: 60, opacity: 0 }}
          whileInView={{ y: 0, opacity: 1 }}
          viewport={{ once: true }}
          transition={{ type: "spring", stiffness: 250, damping: 70, mass: 1 }}
          className="mt-16 text-center"
        >
          <PrimaryButton className="px-8 py-3 gap-2">
            Join the Community <Users className="w-4 h-4" />
          </PrimaryButton>
          <p className="text-xs text-gray-500 mt-3">Free for all VisualDemo AI users</p>
        </motion.div>
      </div>
    </div>
  );
};

export default Community;
