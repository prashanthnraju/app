import React from 'react';
import { motion } from 'framer-motion';
import { PROJECTS_DATA } from '../constants';
import { FolderOpen, Layers } from 'lucide-react';

const ProjectsGrid: React.FC = () => {
  return (
    <section className="py-24 bg-white relative">
       {/* Decorative subtle background blob */}
      <div className="absolute right-0 top-20 -z-0 h-[600px] w-[600px] rounded-full bg-slate-50 opacity-50 blur-[80px]"></div>

      <div className="container mx-auto px-6 relative z-10">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2 className="text-4xl font-bold text-slate-900 mb-4">KPCL Projects</h2>
          <div className="h-1 w-20 bg-slate-200 mx-auto rounded-full"></div>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {PROJECTS_DATA.map((project, index) => (
            <motion.div
              key={project.id}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              whileHover={{ y: -8, transition: { duration: 0.2 } }}
              className={`
                group bg-white rounded-xl p-8 
                border-l-4 ${project.colorBorder} 
                border-y border-r border-slate-200 
                shadow-lg shadow-slate-200/50 
                hover:shadow-2xl hover:shadow-slate-300/50 
                transition-all duration-300 cursor-pointer
              `}
            >
              <div className="mb-4">
                <h3 className="text-xl font-bold text-slate-800 group-hover:text-slate-900 transition-colors">
                  {project.name}
                </h3>
                <span className="text-sm font-semibold text-slate-500 mt-1 block">
                  {project.abbreviation} • {project.capacity}
                </span>
              </div>
              
              <p className="text-slate-600 text-sm leading-relaxed mb-8 min-h-[60px]">
                {project.description}
              </p>

              <div className="grid grid-cols-2 gap-4 pt-6 border-t border-slate-100">
                <div className="text-center">
                  <div className="flex items-center justify-center gap-2 text-slate-800 font-bold text-xl">
                    <FolderOpen className="w-5 h-5 text-slate-400" />
                    {project.stats.drawings.toLocaleString()}
                  </div>
                  <div className="text-xs text-slate-400 uppercase tracking-wide mt-1 font-medium">Drawings</div>
                </div>
                <div className="text-center border-l border-slate-100">
                  <div className="flex items-center justify-center gap-2 text-slate-800 font-bold text-xl">
                    <Layers className="w-5 h-5 text-slate-400" />
                    {project.stats.systems}
                  </div>
                  <div className="text-xs text-slate-400 uppercase tracking-wide mt-1 font-medium">Systems</div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default ProjectsGrid;