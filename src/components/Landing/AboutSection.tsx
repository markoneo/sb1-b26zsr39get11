import React from 'react';
import { X, AlertCircle, CheckCircle } from 'lucide-react';

interface AboutSectionProps {
  onClose: () => void;
}

const AboutSection: React.FC<AboutSectionProps> = ({ onClose }) => {
  return (
    <div className="fixed inset-0 bg-black z-50 overflow-y-auto">
      {/* Header */}
      <header className="sticky top-0 z-10 bg-black/95 backdrop-blur-sm border-b border-zinc-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-3">
              <div className="w-2 h-2 bg-[#9a8b6f] rounded-full animate-pulse"></div>
              <span className="text-white text-xl font-medium tracking-tight">GetTransferOffer</span>
            </div>
            <button
              onClick={onClose}
              className="text-zinc-400 hover:text-white transition-colors p-2 hover:bg-zinc-900 rounded-lg"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>
      </header>

      {/* Content */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        {/* Title */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center space-x-2 bg-zinc-900/60 backdrop-blur-sm border border-zinc-700 rounded-full px-6 py-2 mb-8">
            <div className="w-2 h-2 bg-[#9a8b6f] rounded-full"></div>
            <span className="text-zinc-300 text-xs tracking-widest">ABOUT US</span>
          </div>
          <h1 className="text-4xl md:text-6xl font-medium text-white tracking-tight mb-6">
            OUR <span className="text-[#9a8b6f]">APPROACH</span>
          </h1>
          <p className="text-zinc-400 text-lg max-w-3xl mx-auto">
            Redefining the transfer marketplace with a sustainable model that benefits both drivers and customers
          </p>
        </div>

        {/* Problem & Solution Cards */}
        <div className="grid grid-cols-1 gap-8 mb-16">
          {/* Problem Card */}
          <div className="bg-zinc-900/60 backdrop-blur-sm border border-red-900/30 rounded-lg p-8 md:p-12">
            <div className="flex items-start space-x-4 mb-6">
              <div className="w-14 h-14 bg-red-900/20 rounded-full flex items-center justify-center flex-shrink-0">
                <AlertCircle className="w-7 h-7 text-red-400" />
              </div>
              <div>
                <h2 className="text-3xl font-medium text-white mb-4">Problem</h2>
                <p className="text-zinc-300 leading-relaxed text-lg">
                  Traditional transfer platforms collect full customer payments and often delay payouts to drivers. This leads to operational instability, unreliable service fulfillment, and increased customer dissatisfaction due to no-shows and missed deadlines.
                </p>
              </div>
            </div>
          </div>

          {/* Solution Card */}
          <div className="bg-gradient-to-br from-[#9a8b6f]/10 via-zinc-900/60 to-zinc-900/60 backdrop-blur-sm border border-[#9a8b6f]/30 rounded-lg p-8 md:p-12">
            <div className="flex items-start space-x-4 mb-6">
              <div className="w-14 h-14 bg-[#9a8b6f]/20 rounded-full flex items-center justify-center flex-shrink-0">
                <CheckCircle className="w-7 h-7 text-[#9a8b6f]" />
              </div>
              <div>
                <h2 className="text-3xl font-medium text-white mb-4">Solution</h2>
                <p className="text-zinc-300 leading-relaxed text-lg">
                  GetTransferOffer uses a sustainable, low-risk model: we charge only a <span className="text-[#9a8b6f] font-medium">20% reservation fee</span>, while drivers are paid directly by customers upon ride completion. This ensures guaranteed driver compensation, higher service reliability, and a healthier marketplace ecosystem.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Key Benefits Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
          <div className="bg-zinc-900/40 backdrop-blur-sm border border-zinc-700/50 rounded-lg p-6 text-center">
            <div className="text-[#9a8b6f] text-3xl font-bold mb-2">20%</div>
            <div className="text-white font-medium mb-1">Reservation Fee</div>
            <div className="text-zinc-400 text-sm">Low-risk sustainable model</div>
          </div>

          <div className="bg-zinc-900/40 backdrop-blur-sm border border-zinc-700/50 rounded-lg p-6 text-center">
            <div className="text-[#9a8b6f] text-3xl font-bold mb-2">100%</div>
            <div className="text-white font-medium mb-1">Direct Payment</div>
            <div className="text-zinc-400 text-sm">Drivers paid by customers</div>
          </div>

          <div className="bg-zinc-900/40 backdrop-blur-sm border border-zinc-700/50 rounded-lg p-6 text-center">
            <div className="text-[#9a8b6f] text-3xl font-bold mb-2">0%</div>
            <div className="text-white font-medium mb-1">Delayed Payouts</div>
            <div className="text-zinc-400 text-sm">Immediate compensation</div>
          </div>
        </div>

        {/* CTA */}
        <div className="bg-gradient-to-br from-[#9a8b6f]/10 via-zinc-900/40 to-zinc-900/40 backdrop-blur-sm border border-[#9a8b6f]/30 rounded-2xl p-12 text-center">
          <h2 className="text-3xl md:text-4xl font-medium text-white tracking-tight mb-4">
            JOIN THE <span className="text-[#9a8b6f]">REVOLUTION</span>
          </h2>
          <p className="text-zinc-400 text-lg max-w-2xl mx-auto mb-8">
            Experience a transfer marketplace that works for everyone—drivers, customers, and the ecosystem.
          </p>
          <button
            onClick={onClose}
            className="shiny-cta focus:outline-none"
          >
            <span>GET STARTED</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default AboutSection;
