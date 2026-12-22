import { useState } from 'react';
import { Box, Calculator, RotateCcw } from 'lucide-react';
import type { ExtraTranslations } from '../data/extraTranslations';
import { calculateBlockwork, calculateConcreteVolume } from '../utils/engineeringCalc';
import { ScrollReveal, SpotlightCard } from './MotionPrimitives';

interface EngineeringToolsSectionProps {
  extra: ExtraTranslations['tools'];
}

export function EngineeringToolsSection({ extra }: EngineeringToolsSectionProps) {
  const [activeTab, setActiveTab] = useState<'blockwork' | 'concrete'>('blockwork');

  // Blockwork state
  const [wallLen, setWallLen] = useState('10');
  const [wallHeight, setWallHeight] = useState('3');
  const [deduction, setDeduction] = useState('2');
  const [wastePct, setWastePct] = useState<0 | 5 | 10>(5);

  // Concrete state
  const [concLen, setConcLen] = useState('5');
  const [concWidth, setConcWidth] = useState('4');
  const [concDepth, setConcDepth] = useState('0.2');
  const [includeWaste, setIncludeWaste] = useState(true);

  const blockResult = calculateBlockwork({
    lengthM: Number(wallLen) || 0,
    heightM: Number(wallHeight) || 0,
    deductionSqm: Number(deduction) || 0,
    wastePct,
  });

  const concResult = calculateConcreteVolume({
    lengthM: Number(concLen) || 0,
    widthM: Number(concWidth) || 0,
    depthM: Number(concDepth) || 0,
    includeWaste,
  });

  const handleReset = () => {
    if (activeTab === 'blockwork') {
      setWallLen('10');
      setWallHeight('3');
      setDeduction('2');
      setWastePct(5);
    } else {
      setConcLen('5');
      setConcWidth('4');
      setConcDepth('0.2');
      setIncludeWaste(true);
    }
  };

  return (
    <section id="tools" className="py-16 sm:py-24 scroll-mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <ScrollReveal>
          <div className="max-w-2xl mb-10">
            <p className="text-xs font-semibold text-[#6A1B9A] dark:text-[#00F5D4] mb-3">
              {extra.kicker}
            </p>
            <h2
              className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-[#12121A] dark:text-white mb-4"
              style={{ textWrap: 'balance' }}
            >
              {extra.title}
            </h2>
            <p className="text-base text-[#4B5563] dark:text-[#A8A2C5] leading-relaxed">
              {extra.subtitle}
            </p>
          </div>
        </ScrollReveal>

        <ScrollReveal delayMs={80}>
          <SpotlightCard className="glass-surface light-elevated rounded-3xl p-5 sm:p-8 lg:p-10">
            {/* Compact Tab Bar */}
            <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-black/8 dark:border-white/10 mb-7">
              <div
                role="tablist"
                aria-label={extra.title}
                className="inline-flex flex-wrap items-center gap-1.5 p-1 rounded-xl bg-black/[0.04] dark:bg-white/[0.05] border border-black/8 dark:border-white/10"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'blockwork'}
                  onClick={() => setActiveTab('blockwork')}
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                    activeTab === 'blockwork'
                      ? 'bg-gradient-to-r from-[#6A1B9A] to-[#3F51B5] dark:from-[#7B2CBF] dark:to-[#9D4EDD] text-white shadow-md shadow-[#7B2CBF]/25'
                      : 'text-[#4B5563] dark:text-[#A8A2C5] hover:text-[#12121A] dark:hover:text-white'
                  }`}
                >
                  <Box className="w-4 h-4 shrink-0" />
                  <span>{extra.tabBlockwork}</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'concrete'}
                  onClick={() => setActiveTab('concrete')}
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                    activeTab === 'concrete'
                      ? 'bg-gradient-to-r from-[#6A1B9A] to-[#3F51B5] dark:from-[#7B2CBF] dark:to-[#9D4EDD] text-white shadow-md shadow-[#7B2CBF]/25'
                      : 'text-[#4B5563] dark:text-[#A8A2C5] hover:text-[#12121A] dark:hover:text-white'
                  }`}
                >
                  <Calculator className="w-4 h-4 shrink-0" />
                  <span>{extra.tabConcrete}</span>
                </button>
              </div>

              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium text-[#4B5563] dark:text-[#A8A2C5] hover:bg-black/5 dark:hover:bg-white/8 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{extra.resetBtn}</span>
              </button>
            </div>

            {activeTab === 'blockwork' ? (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-stretch">
                <div className="lg:col-span-7 space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <label className="block space-y-1.5">
                      <span className="text-xs font-semibold text-[#4B5563] dark:text-[#C5C0DE]">
                        {extra.wallLength}
                      </span>
                      <input
                        type="number"
                        min="0"
                        step="0.1"
                        dir="ltr"
                        value={wallLen}
                        onChange={(e) => setWallLen(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl text-sm font-mono-tabular bg-black/[0.03] dark:bg-white/[0.05] border border-black/12 dark:border-white/14 text-[#12121A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#9D4EDD]"
                      />
                    </label>
                    <label className="block space-y-1.5">
                      <span className="text-xs font-semibold text-[#4B5563] dark:text-[#C5C0DE]">
                        {extra.wallHeight}
                      </span>
                      <input
                        type="number"
                        min="0"
                        step="0.1"
                        dir="ltr"
                        value={wallHeight}
                        onChange={(e) => setWallHeight(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl text-sm font-mono-tabular bg-black/[0.03] dark:bg-white/[0.05] border border-black/12 dark:border-white/14 text-[#12121A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#9D4EDD]"
                      />
                    </label>
                    <label className="block space-y-1.5">
                      <span className="text-xs font-semibold text-[#4B5563] dark:text-[#C5C0DE]">
                        {extra.deduction}
                      </span>
                      <input
                        type="number"
                        min="0"
                        step="0.1"
                        dir="ltr"
                        value={deduction}
                        onChange={(e) => setDeduction(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl text-sm font-mono-tabular bg-black/[0.03] dark:bg-white/[0.05] border border-black/12 dark:border-white/14 text-[#12121A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#9D4EDD]"
                      />
                    </label>
                  </div>

                  <div>
                    <p className="text-xs font-semibold text-[#4B5563] dark:text-[#C5C0DE] mb-2.5">
                      {extra.wasteLabel}
                    </p>
                    <div className="flex flex-wrap items-center gap-2">
                      {([0, 5, 10] as const).map((pct) => (
                        <button
                          key={pct}
                          type="button"
                          onClick={() => setWastePct(pct)}
                          className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer border ${
                            wastePct === pct
                              ? 'bg-[#6A1B9A]/12 dark:bg-[#00F5D4]/15 text-[#6A1B9A] dark:text-[#00F5D4] border-[#6A1B9A]/35 dark:border-[#00F5D4]/45'
                              : 'bg-black/[0.025] dark:bg-white/[0.03] text-[#4B5563] dark:text-[#A8A2C5] border-black/10 dark:border-white/10 hover:border-[#9D4EDD]/40'
                          }`}
                        >
                          {pct === 0 ? extra.noWaste : `+${pct}%`}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Output Summary Card */}
                <div className="lg:col-span-5 rounded-2xl p-6 bg-gradient-to-br from-[#6A1B9A]/8 to-[#3F51B5]/8 dark:from-[#7B2CBF]/18 dark:to-[#0E0C22]/85 border border-[#6A1B9A]/20 dark:border-[#00F5D4]/25 flex flex-col justify-between gap-5">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-xs text-[#4B5563] dark:text-[#A8A2C5] mb-1">
                        {extra.wallAreaResult}
                      </p>
                      <div dir="ltr" className="inline-block font-mono-tabular text-2xl sm:text-3xl font-bold text-[#12121A] dark:text-white">
                        {blockResult.netArea.toFixed(2)} m²
                      </div>
                    </div>
                    <div>
                      <p className="text-xs text-[#4B5563] dark:text-[#A8A2C5] mb-1">
                        {extra.blocksResult}
                      </p>
                      <div dir="ltr" className="inline-block font-mono-tabular text-2xl sm:text-3xl font-bold text-[#6A1B9A] dark:text-[#00F5D4]">
                        {blockResult.totalBlocks.toLocaleString('en-US')}
                      </div>
                    </div>
                  </div>
                  <p className="text-xs text-[#4B5563] dark:text-[#A8A2C5] pt-4 border-t border-black/8 dark:border-white/10">
                    {extra.blocksNote}
                  </p>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-stretch">
                <div className="lg:col-span-7 space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <label className="block space-y-1.5">
                      <span className="text-xs font-semibold text-[#4B5563] dark:text-[#C5C0DE]">
                        {extra.concLength}
                      </span>
                      <input
                        type="number"
                        min="0"
                        step="0.1"
                        dir="ltr"
                        value={concLen}
                        onChange={(e) => setConcLen(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl text-sm font-mono-tabular bg-black/[0.03] dark:bg-white/[0.05] border border-black/12 dark:border-white/14 text-[#12121A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#9D4EDD]"
                      />
                    </label>
                    <label className="block space-y-1.5">
                      <span className="text-xs font-semibold text-[#4B5563] dark:text-[#C5C0DE]">
                        {extra.concWidth}
                      </span>
                      <input
                        type="number"
                        min="0"
                        step="0.1"
                        dir="ltr"
                        value={concWidth}
                        onChange={(e) => setConcWidth(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl text-sm font-mono-tabular bg-black/[0.03] dark:bg-white/[0.05] border border-black/12 dark:border-white/14 text-[#12121A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#9D4EDD]"
                      />
                    </label>
                    <label className="block space-y-1.5">
                      <span className="text-xs font-semibold text-[#4B5563] dark:text-[#C5C0DE]">
                        {extra.concDepth}
                      </span>
                      <input
                        type="number"
                        min="0"
                        step="0.05"
                        dir="ltr"
                        value={concDepth}
                        onChange={(e) => setConcDepth(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl text-sm font-mono-tabular bg-black/[0.03] dark:bg-white/[0.05] border border-black/12 dark:border-white/14 text-[#12121A] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#9D4EDD]"
                      />
                    </label>
                  </div>

                  <label className="inline-flex items-center gap-3 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={includeWaste}
                      onChange={(e) => setIncludeWaste(e.target.checked)}
                      className="w-4 h-4 accent-[#7B2CBF] rounded cursor-pointer"
                    />
                    <span className="text-xs sm:text-sm font-medium text-[#4B5563] dark:text-[#C5C0DE]">
                      {extra.wasteToggle}
                    </span>
                  </label>
                </div>

                {/* Output Summary Card */}
                <div className="lg:col-span-5 rounded-2xl p-6 bg-gradient-to-br from-[#6A1B9A]/8 to-[#3F51B5]/8 dark:from-[#7B2CBF]/18 dark:to-[#0E0C22]/85 border border-[#6A1B9A]/20 dark:border-[#00F5D4]/25 flex flex-col justify-between gap-5">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-xs text-[#4B5563] dark:text-[#A8A2C5] mb-1">
                        {extra.baseVolumeLabel}
                      </p>
                      <div dir="ltr" className="inline-block font-mono-tabular text-2xl sm:text-3xl font-bold text-[#12121A] dark:text-white">
                        {concResult.baseVolume.toFixed(2)} m³
                      </div>
                    </div>
                    <div>
                      <p className="text-xs text-[#4B5563] dark:text-[#A8A2C5] mb-1">
                        {extra.totalVolumeLabel}
                      </p>
                      <div dir="ltr" className="inline-block font-mono-tabular text-2xl sm:text-3xl font-bold text-[#6A1B9A] dark:text-[#00F5D4]">
                        {concResult.totalVolume.toFixed(2)} m³
                      </div>
                    </div>
                  </div>
                  <div className="text-xs text-[#4B5563] dark:text-[#A8A2C5] pt-4 border-t border-black/8 dark:border-white/10 flex items-center justify-between gap-2">
                    <span>{extra.bagsEstimateLabel}</span>
                    <span className="font-semibold text-[#12121A] dark:text-white inline-flex items-center gap-1.5">
                      <span dir="ltr" className="font-mono-tabular">
                        ~{concResult.estimatedBags}
                      </span>
                      <span>{extra.bagsUnit}</span>
                    </span>
                  </div>
                </div>
              </div>
            )}
          </SpotlightCard>
        </ScrollReveal>
      </div>
    </section>
  );
}
