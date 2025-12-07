import React from 'react';
import { motion } from 'framer-motion';
import { Database, ShieldCheck, Zap } from 'lucide-react';

interface HeroProps {
  onBrowse: () => void;
}

const Hero: React.FC<HeroProps> = ({ onBrowse }) => {
  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden bg-white">
      <div className="absolute left-0 right-0 top-0 -z-10 m-auto h-[310px] w-[310px] rounded-full bg-blue-400 opacity-20 blur-[100px]"></div>
      
      {/* Floating Shapes Animation - Using Framer Motion for smooth physics */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <motion.div
          animate={{
            y: [0, -30, 0],
            rotate: [0, 10, 0],
          }}
          transition={{
            duration: 8,
            repeat: Infinity,
            ease: "easeInOut"
          }}
          className="absolute top-[15%] left-[10%] w-24 h-24 rounded-full border-4 border-slate-200/60"
        />
        <motion.div
           animate={{
            y: [0, 40, 0],
            rotate: [0, -15, 0],
          }}
          transition={{
            duration: 12,
            repeat: Infinity,
            ease: "easeInOut",
            delay: 1
          }}
          className="absolute top-[60%] right-[15%] w-16 h-16 border-4 border-slate-200/60"
        />
        <motion.div
           animate={{
            y: [0, -25, 0],
            scale: [1, 1.1, 1],
          }}
          transition={{
            duration: 10,
            repeat: Infinity,
            ease: "easeInOut",
            delay: 2
          }}
          className="absolute bottom-[20%] left-[20%] w-32 h-32 rounded-full border-4 border-slate-300/40"
        />
      </div>

      <div className="container mx-auto px-6 relative z-10 pt-20">
        <div className="flex flex-col items-center text-center max-w-4xl mx-auto">
          
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="mb-8"
          >
             <div className="inline-flex items-center justify-center p-3 bg-slate-100 rounded-2xl mb-6 shadow-sm border border-slate-200">
                <Database className="w-8 h-8 text-slate-700" />
             </div>
             <h1 className="text-5xl md:text-6xl font-bold tracking-tight text-slate-900 mb-6 leading-tight">
               KPCL Drawing <br/>
               <span className="text-transparent bg-clip-text bg-gradient-to-r from-slate-700 to-slate-500">
                 Repository
               </span>
             </h1>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
          >
            <p className="text-2xl font-light text-slate-600 mb-4">
              Next-Generation Digital Asset Management
            </p>
            <p className="text-lg text-slate-500 mb-10 max-w-2xl mx-auto leading-relaxed">
              Centralized, secure, and intelligent document management system for Karnataka Power Corporation Limited's engineering drawings and technical documentation.
            </p>
            
            <div className="flex flex-wrap gap-4 justify-center">
              <button 
                onClick={onBrowse}
                className="group relative px-8 py-4 bg-slate-900 text-white rounded-full font-semibold shadow-xl shadow-slate-900/20 hover:shadow-2xl hover:shadow-slate-900/30 hover:-translate-y-1 transition-all duration-300 flex items-center gap-2"
              >
                Browse Repository
                <ShieldCheck className="w-4 h-4 group-hover:scale-110 transition-transform" />
              </button>
              
              <button 
                onClick={() => alert("Learn more")}
                className="px-8 py-4 bg-white text-slate-700 border border-slate-200 rounded-full font-semibold hover:bg-slate-50 hover:border-slate-300 transition-all duration-300 flex items-center gap-2"
              >
                Learn More
                <Zap className="w-4 h-4" />
              </button>
            </div>
          </motion.div>

        </div>
      </div>
    </section>
  );
};

export default Hero;