import React from 'react';
import { Link } from 'react-router-dom';
import { Navbar } from '../components/layout/Navbar';
import { Footer } from '../components/layout/Footer';
import { ShieldCheck, BarChart4, Users2, Zap, ArrowRight } from 'lucide-react';

export const LandingPage: React.FC = () => {
  const valuePillars = [
    {
      title: 'Predict Retention Risks',
      description: 'Run robust ML models to discover churn patterns before they happen.',
      icon: <ShieldCheck className="w-6 h-6 text-indigo-600" />
    },
    {
      title: 'Explain ML Decisions',
      description: 'See local log-odds contributions and identify exactly why customers are leaving.',
      icon: <BarChart4 className="w-6 h-6 text-indigo-600" />
    },
    {
      title: 'Actionable Strategies',
      description: 'Get automated retention recommendations tailored directly to customer conditions.',
      icon: <Zap className="w-6 h-6 text-indigo-600" />
    },
    {
      title: 'Customer Priority Queue',
      description: 'Focus on high-value priority risks and execute manual outreach successfully.',
      icon: <Users2 className="w-6 h-6 text-indigo-600" />
    }
  ];

  return (
    <div className="min-h-screen bg-[#F7F8FC] flex flex-col justify-between bg-grid-overlay relative">
      <Navbar />

      {/* Radial glows in background */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] radial-glow-violet pointer-events-none z-0"></div>
      <div className="absolute bottom-20 left-0 w-[600px] h-[600px] radial-glow-blue pointer-events-none z-0"></div>

      <main className="flex-grow z-10">
        {/* Hero Section */}
        <section className="max-w-7xl mx-auto px-6 py-20 lg:py-28 text-center">
          <div className="inline-flex items-center gap-2 bg-indigo-50 border border-indigo-100 px-3.5 py-1.5 rounded-full text-xs font-bold text-indigo-600 mb-6">
            <span className="w-1.5 h-1.5 rounded-full bg-indigo-600"></span>
            Version 2.0 AI Engine Active
          </div>
          <h2 className="text-5xl lg:text-7xl font-extrabold text-slate-900 tracking-tight leading-tight max-w-4xl mx-auto">
            Turn Customer Behavior Into{' '}
            <span className="bg-gradient-to-r from-indigo-600 via-purple-600 to-violet-600 bg-clip-text text-transparent">
              Retention Intelligence.
            </span>
          </h2>
          <p className="text-lg lg:text-xl text-slate-500 max-w-2xl mx-auto mt-6 leading-relaxed">
            ChurnSense is an AI-powered enterprise platform. Predict customer churn, expose key risk drivers, and trigger automated strategy playbooks instantly.
          </p>

          <div className="flex flex-wrap justify-center gap-4 mt-10">
            <Link
              to="/dashboard"
              className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-base rounded-xl px-8 py-4 shadow-lg shadow-indigo-600/20 transition-all duration-200 inline-flex items-center gap-2 hover:-translate-y-0.5"
            >
              Launch Dashboard <ArrowRight size={18} />
            </Link>
            <Link
              to="/customer-analysis"
              className="bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 font-semibold text-base rounded-xl px-8 py-4 shadow-sm transition-all duration-200 hover:-translate-y-0.5"
            >
              Analyze a Customer
            </Link>
          </div>

          {/* Metric Strip */}
          <div className="max-w-4xl mx-auto mt-16 bg-white/80 border border-slate-200/60 p-6 rounded-2xl shadow-[0_8px_30px_rgba(15,23,42,0.03)] backdrop-blur-md grid grid-cols-2 md:grid-cols-4 gap-6">
            <div>
              <span className="text-3xl font-extrabold text-slate-900 block">7,000+</span>
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-widest mt-1 block">Historical Profiles</span>
            </div>
            <div>
              <span className="text-3xl font-extrabold text-slate-900 block">84.6%</span>
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-widest mt-1 block">Champion ROC-AUC</span>
            </div>
            <div>
              <span className="text-3xl font-extrabold text-slate-900 block">4 Tiers</span>
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-widest mt-1 block">Risk Categorization</span>
            </div>
            <div>
              <span className="text-3xl font-extrabold text-slate-900 block">&lt; 10ms</span>
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-widest mt-1 block">Inference Speed</span>
            </div>
          </div>
        </section>

        {/* Mockup Preview Section */}
        <section className="max-w-7xl mx-auto px-6 pb-24">
          <div className="bg-white border border-slate-200/80 rounded-3xl shadow-[0_20px_50px_rgba(15,23,42,0.05)] p-4 overflow-hidden relative group">
            <div className="border border-slate-100 rounded-2xl overflow-hidden aspect-[16/9] bg-slate-50 flex items-center justify-center p-8 relative">
              {/* Decorative grid pattern */}
              <div className="absolute inset-0 bg-grid-overlay opacity-40"></div>
              
              <div className="z-10 text-center max-w-lg bg-white/90 border border-slate-200/60 p-8 rounded-2xl shadow-xl backdrop-blur-md">
                <span className="text-xs font-bold text-indigo-600 uppercase tracking-widest block mb-2">Live Demo Sandbox</span>
                <h3 className="text-2xl font-extrabold text-slate-900 tracking-tight">Interactive Churn Sandbox</h3>
                <p className="text-sm text-slate-500 mt-2 leading-relaxed">
                  Input customer demographics, billing rates, and service options to run predictions, see log-odds, and retrieve recommendations instantly.
                </p>
                <Link
                  to="/customer-analysis"
                  className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm rounded-xl px-5 py-2.5 mt-6 inline-flex items-center gap-2 transition-all duration-200 shadow-md shadow-indigo-600/10"
                >
                  Start Analyzing <ArrowRight size={16} />
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* How It Works Section */}
        <section className="bg-white border-y border-slate-100 py-24">
          <div className="max-w-7xl mx-auto px-6">
            <div className="text-center max-w-2xl mx-auto mb-16">
              <span className="text-xs font-bold text-indigo-600 uppercase tracking-widest block mb-2">Architectural Flow</span>
              <h3 className="text-3xl font-extrabold text-slate-900 tracking-tight">How ChurnSense Intelligence Works</h3>
              <p className="text-sm text-slate-500 mt-2">
                A seamless data-backed pipeline translating raw inputs into validated retention actions.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-5 gap-8 items-center">
              <div className="bg-slate-50 border border-slate-200/60 p-6 rounded-2xl text-center">
                <span className="w-8 h-8 rounded-full bg-indigo-50 border border-indigo-200 flex items-center justify-center text-sm font-bold text-indigo-600 mx-auto mb-4">1</span>
                <h4 className="font-bold text-slate-800 text-sm">Customer Profile</h4>
                <p className="text-xs text-slate-500 mt-2">Input billing details, contract types, and active services.</p>
              </div>
              <div className="hidden md:flex justify-center text-slate-300">
                <ArrowRight size={24} />
              </div>
              <div className="bg-slate-50 border border-slate-200/60 p-6 rounded-2xl text-center">
                <span className="w-8 h-8 rounded-full bg-indigo-50 border border-indigo-200 flex items-center justify-center text-sm font-bold text-indigo-600 mx-auto mb-4">2</span>
                <h4 className="font-bold text-slate-800 text-sm">Inference Engine</h4>
                <p className="text-xs text-slate-500 mt-2">FastAPI backend processes data through the pre-trained ML pipeline.</p>
              </div>
              <div className="hidden md:flex justify-center text-slate-300">
                <ArrowRight size={24} />
              </div>
              <div className="bg-slate-50 border border-slate-200/60 p-6 rounded-2xl text-center">
                <span className="w-8 h-8 rounded-full bg-indigo-50 border border-indigo-200 flex items-center justify-center text-sm font-bold text-indigo-600 mx-auto mb-4">3</span>
                <h4 className="font-bold text-slate-800 text-sm">Decision Output</h4>
                <p className="text-xs text-slate-500 mt-2">Returns probability, risk tiers, and target retention guidelines.</p>
              </div>
            </div>
          </div>
        </section>

        {/* Pillars / Features Grid */}
        <section className="max-w-7xl mx-auto px-6 py-24">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <span className="text-xs font-bold text-indigo-600 uppercase tracking-widest block mb-2">Core Pillars</span>
            <h3 className="text-3xl font-extrabold text-slate-900 tracking-tight">Engineered for Retention Action</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {valuePillars.map((pillar, idx) => (
              <div key={idx} className="bg-white border border-slate-200/60 p-8 rounded-2xl shadow-[0_4px_20px_rgba(15,23,42,0.02)] hover:shadow-md transition-all duration-300">
                <div className="mb-4">{pillar.icon}</div>
                <h4 className="font-extrabold text-slate-800 text-base tracking-tight">{pillar.title}</h4>
                <p className="text-sm text-slate-500 mt-2 leading-relaxed">{pillar.description}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Final Call to Action */}
        <section className="max-w-5xl mx-auto px-6 pb-24">
          <div className="bg-gradient-to-br from-indigo-900 via-indigo-950 to-slate-950 rounded-3xl p-12 text-center text-white relative overflow-hidden shadow-2xl">
            <div className="absolute top-0 left-0 w-full h-full bg-grid-overlay opacity-10"></div>
            <div className="relative z-10 max-w-2xl mx-auto">
              <h3 className="text-3xl lg:text-4xl font-extrabold tracking-tight">Ready to optimize customer loyalty?</h3>
              <p className="text-slate-300 text-sm mt-4 leading-relaxed max-w-md mx-auto">
                Access model analytics, view priority risk tiers, and run predictions in the live sandbox explorer now.
              </p>
              <div className="mt-8 flex justify-center gap-4">
                <Link
                  to="/dashboard"
                  className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm rounded-xl px-6 py-3.5 shadow-lg shadow-indigo-600/10 transition-all duration-200"
                >
                  Enter Platform
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};
