import { useState, useEffect } from "react";
import { useLatestReadings } from "@/hooks/use-readings";
import { MetricCard } from "@/components/MetricCard";
import { AQIIndicator } from "@/components/AQIIndicator";
import { motion, AnimatePresence } from "framer-motion";
import { clsx } from "clsx";
import { 
  CloudRain, 
  Wind, 
  Thermometer, 
  Droplets, 
  Activity, 
  Atom, 
  CloudFog,
  MapPin,
  Clock,
  LayoutGrid,
  Play,
  Pause,
  Coffee,
  Sofa,
  Briefcase,
  Settings as SettingsIcon,
  Info,
  Palette,
  Ruler,
  Menu,
  X
} from "lucide-react";

export default function Dashboard() {
  const { data: readings, isLoading, isError } = useLatestReadings();
  const [activeIndex, setActiveIndex] = useState(0);
  const [isAutoScroll, setIsAutoScroll] = useState(true);
  const [view, setView] = useState<'dashboard' | 'settings'>('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [tempUnit, setTempUnit] = useState<'C' | 'F'>('C');

  // Conversion helper
  const convertTemp = (f: number | null | undefined) => {
    if (f === null || f === undefined) return null;
    if (tempUnit === 'C') return (f - 32) * 5 / 9;
    return f;
  };

  const [time, setTime] = useState(new Date());

  // Clock effect
  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Filter readings
  const indoorReadings = readings?.filter(r => r.isIndoor) || [];
  const outdoorReading = readings?.find(r => !r.isIndoor) || null;

  // Carousel effect
  useEffect(() => {
    if (indoorReadings.length <= 1 || !isAutoScroll || view === 'settings') return;
    
    const interval = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % indoorReadings.length);
    }, 60000); // 1 minute per slide

    return () => clearInterval(interval);
  }, [indoorReadings.length, isAutoScroll, view]);

  const getLocationIcon = (name: string) => {
    const lower = name.toLowerCase();
    if (lower.includes('cafeteria') || lower.includes('kitchen')) return <Coffee className="w-6 h-6" />;
    if (lower.includes('lobby') || lower.includes('living')) return <Sofa className="w-6 h-6" />;
    if (lower.includes('office') || lower.includes('work')) return <Briefcase className="w-6 h-6" />;
    return <LayoutGrid className="w-6 h-6" />;
  };

  if (isLoading) {
    return (
      <div className="h-screen w-full bg-[hsl(220,15%,10%)] flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-primary border-r-2 border-r-transparent"></div>
      </div>
    );
  }

  if (isError || !readings || indoorReadings.length === 0) {
    return (
      <div className="h-screen w-full bg-[hsl(220,15%,10%)] flex items-center justify-center text-white/50 flex-col gap-4">
        <CloudRain className="w-16 h-16 opacity-20" />
        <p>Unable to load dashboard data.</p>
      </div>
    );
  }

  const currentReading = indoorReadings[activeIndex];

  // Helper to format Date
  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat('en-US', { 
      weekday: 'long', 
      month: 'long', 
      day: 'numeric' 
    }).format(date);
  };
  
  const formatTime = (date: Date) => {
    return new Intl.DateTimeFormat('en-US', { 
      hour: '2-digit', 
      minute: '2-digit' 
    }).format(date);
  };

  return (
    <div className="flex w-full h-screen bg-black overflow-hidden font-body text-white flex-col md:flex-row">
      {/* Sidebar Navigation - Hidden on mobile, visible on md+ */}
      <nav className={clsx(
        "absolute md:relative h-full z-40 glass-panel border-r border-white/10 flex flex-col items-center py-6 md:py-8 transition-all duration-300",
        isSidebarOpen ? "w-24 left-0" : "-left-24 w-24 md:left-0"
      )}>
        <div className="mb-8 md:mb-12">
          <button 
            onClick={() => {
              setView('dashboard');
              setIsAutoScroll(true);
            }}
            className="w-9 md:w-10 h-9 md:h-10 rounded-xl bg-primary/20 flex items-center justify-center hover:bg-primary/30 transition-colors"
          >
            <Activity className="w-5 md:w-6 h-5 md:h-6 text-primary" />
          </button>
        </div>

        <div className="flex flex-col gap-4 md:gap-6 w-full px-3 md:px-4">
          {indoorReadings.map((reading, idx) => (
            <button
              key={reading.id}
              onClick={() => {
                setView('dashboard');
                setActiveIndex(idx);
                setIsAutoScroll(false);
              }}
              className={clsx(
                "w-full aspect-square rounded-xl md:rounded-2xl flex items-center justify-center transition-all duration-300 group relative text-sm md:text-base",
                (view === 'dashboard' && idx === activeIndex)
                  ? "bg-white/20 text-white shadow-lg shadow-white/5" 
                  : "text-white/40 hover:text-white hover:bg-white/10"
              )}
            >
              {getLocationIcon(reading.locationName)}
              {(view === 'dashboard' && idx === activeIndex) && (
                <div className="absolute left-0 w-1 h-6 md:h-8 bg-primary rounded-r-full -ml-3 md:-ml-4" />
              )}
              <div className="absolute left-full ml-4 px-2 py-1 bg-black/80 rounded-md text-xs whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50 hidden md:block">
                {reading.locationName}
              </div>
            </button>
          ))}
        </div>

        <div className="mt-auto flex flex-col gap-4 md:gap-6 items-center">
          <button
            onClick={() => setView('settings')}
            className={clsx(
              "w-10 md:w-12 h-10 md:h-12 rounded-xl md:rounded-2xl flex items-center justify-center transition-all duration-300 group relative",
              view === 'settings'
                ? "bg-white/20 text-white" 
                : "text-white/40 hover:text-white hover:bg-white/10"
            )}
          >
            <SettingsIcon className="w-5 md:w-6 h-5 md:h-6" />
            {view === 'settings' && (
              <div className="absolute left-0 w-1 h-6 md:h-8 bg-primary rounded-r-full -ml-3 md:-ml-6" />
            )}
            <div className="absolute left-full ml-4 px-2 py-1 bg-black/80 rounded-md text-xs whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50 hidden md:block">
              Settings
            </div>
          </button>

          <button
            onClick={() => {
              setView('dashboard');
              setIsAutoScroll(!isAutoScroll);
            }}
            className={clsx(
              "w-10 md:w-12 h-10 md:h-12 rounded-full flex items-center justify-center transition-all duration-300 border",
              (isAutoScroll && view === 'dashboard')
                ? "bg-primary/20 border-primary/50 text-primary" 
                : "bg-transparent border-white/10 text-white/40 hover:text-white hover:border-white/30"
            )}
            title={isAutoScroll ? "Auto-scroll ON" : "Auto-scroll OFF"}
          >
            {(isAutoScroll && view === 'dashboard') ? <Pause className="w-4 md:w-5 h-4 md:h-5" /> : <Play className="w-4 md:w-5 h-4 md:h-5 pl-0.5" />}
          </button>
        </div>
      </nav>

      {/* Mobile Overlay */}
      {isSidebarOpen && (
        <div 
          className="absolute md:hidden inset-0 bg-black/50 z-30"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Main Content Area */}
      <div className="flex-1 relative h-full w-full overflow-y-auto md:overflow-hidden">
        {/* Dynamic Background */}
        <div className="absolute inset-0 z-0">
          <img 
            src="https://images.unsplash.com/photo-1497366216548-37526070297c?q=80&w=2301&auto=format&fit=crop" 
            alt="Background" 
            className="w-full h-full object-cover opacity-40 blur-sm scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent" />
        </div>

        <div className="relative z-10 w-full h-full flex flex-col p-4 sm:p-6 md:p-8 lg:p-12 gap-6 md:gap-8">
          
          {/* Header Bar */}
          <header className="flex justify-between items-start gap-4">
            <div className="flex flex-col flex-1 min-w-0">
              <div className="flex items-center gap-3 md:gap-0 md:mb-2">
                <button 
                  onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                  className="md:hidden p-2 hover:bg-white/10 rounded-lg transition-colors flex-shrink-0"
                >
                  {isSidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
                </button>
                <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-display font-bold tracking-tight text-white">
                  {view === 'settings' ? 'Settings' : 'Air Quality'}
                </h1>
              </div>
              <div className="flex items-center gap-2 sm:gap-3 text-white/70 flex-wrap text-sm md:text-base">
                {view === 'settings' ? (
                  <div className="flex items-center gap-2">
                    <SettingsIcon className="w-4 md:w-5 h-4 md:h-5 flex-shrink-0" />
                    <span className="tracking-wide">System Configuration</span>
                  </div>
                ) : (
                  <>
                    <MapPin className="w-4 md:w-5 h-4 md:h-5 flex-shrink-0" />
                    <span className="tracking-wide truncate">{currentReading.locationName}</span>
                    {!isAutoScroll && (
                      <span className="text-xs px-2 py-0.5 rounded-full bg-white/10 border border-white/10 flex-shrink-0">Manual</span>
                    )}
                  </>
                )}
              </div>
            </div>

            <div className="flex flex-col items-end flex-shrink-0">
              <div className="text-2xl sm:text-4xl md:text-5xl lg:text-6xl font-mono font-medium tracking-tight">
                {formatTime(time)}
              </div>
              <div className="text-xs sm:text-sm md:text-lg text-white/60 font-medium">
                {formatDate(time)}
              </div>
            </div>
          </header>

          {view === 'settings' ? (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 w-full overflow-y-auto md:overflow-hidden flex-1"
            >
              <div className="glass-panel rounded-xl sm:rounded-2xl p-5 sm:p-8 flex flex-col gap-4 sm:gap-6">
                <div className="flex items-center gap-3 sm:gap-4 text-white/80">
                  <div className="p-2 sm:p-3 bg-white/5 rounded-lg sm:rounded-xl flex-shrink-0">
                    <Ruler className="w-5 sm:w-6 h-5 sm:h-6" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-lg sm:text-xl font-medium">Units</h3>
                    <p className="text-xs sm:text-sm text-white/50">Measurement preferences</p>
                  </div>
                </div>
                <div className="space-y-3 sm:space-y-4">
                  <div className="flex items-center justify-between p-3 sm:p-4 bg-white/5 rounded-lg sm:rounded-xl border border-white/10 gap-2">
                    <span className="text-white/80 text-sm sm:text-base">Temperature</span>
                    <div className="flex bg-black/20 rounded-lg p-1 flex-shrink-0">
                      <button 
                        onClick={() => setTempUnit('F')}
                        className={clsx(
                          "px-2 sm:px-3 py-1 rounded-md text-xs sm:text-sm font-medium transition-colors",
                          tempUnit === 'F' ? "bg-white/20 text-white" : "text-white/50 hover:text-white"
                        )}
                      >
                        °F
                      </button>
                      <button 
                        onClick={() => setTempUnit('C')}
                        className={clsx(
                          "px-2 sm:px-3 py-1 rounded-md text-xs sm:text-sm font-medium transition-colors",
                          tempUnit === 'C' ? "bg-white/20 text-white" : "text-white/50 hover:text-white"
                        )}
                      >
                        °C
                      </button>
                    </div>
                  </div>
                  <div className="flex items-center justify-between p-3 sm:p-4 bg-white/5 rounded-lg sm:rounded-xl border border-white/10 gap-2">
                    <span className="text-white/80 text-sm sm:text-base">Particles</span>
                    <div className="flex bg-black/20 rounded-lg p-1 flex-shrink-0">
                      <button className="px-2 sm:px-3 py-1 rounded-md bg-white/20 text-white text-xs sm:text-sm font-medium">µg/m³</button>
                    </div>
                  </div>
                </div>
              </div>

              <div className="glass-panel rounded-xl sm:rounded-2xl p-5 sm:p-8 flex flex-col gap-4 sm:gap-6">
                <div className="flex items-center gap-3 sm:gap-4 text-white/80">
                  <div className="p-2 sm:p-3 bg-white/5 rounded-lg sm:rounded-xl flex-shrink-0">
                    <Palette className="w-5 sm:w-6 h-5 sm:h-6" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-lg sm:text-xl font-medium">Appearance</h3>
                    <p className="text-xs sm:text-sm text-white/50">Display customization</p>
                  </div>
                </div>
                <div className="space-y-3 sm:space-y-4">
                  <div className="flex items-center justify-between p-3 sm:p-4 bg-white/5 rounded-lg sm:rounded-xl border border-white/10 gap-2">
                    <span className="text-white/80 text-sm sm:text-base">Theme</span>
                    <div className="flex bg-black/20 rounded-lg p-1 flex-shrink-0">
                      <button className="px-2 sm:px-3 py-1 rounded-md bg-white/20 text-white text-xs sm:text-sm font-medium">Dark</button>
                      <button className="px-2 sm:px-3 py-1 rounded-md text-white/50 text-xs sm:text-sm font-medium hover:text-white">Light</button>
                    </div>
                  </div>
                  <div className="flex items-center justify-between p-3 sm:p-4 bg-white/5 rounded-lg sm:rounded-xl border border-white/10 gap-2">
                    <span className="text-white/80 text-sm sm:text-base">Glass Effect</span>
                    <div className="w-10 sm:w-12 h-5 sm:h-6 bg-primary/20 rounded-full relative cursor-pointer border border-primary/50 flex-shrink-0">
                      <div className="absolute right-1 top-0.5 sm:top-1 w-3 sm:w-4 h-3 sm:h-4 bg-primary rounded-full shadow-sm" />
                    </div>
                  </div>
                </div>
              </div>

              <div className="glass-panel rounded-xl sm:rounded-2xl p-5 sm:p-8 flex flex-col gap-4 sm:gap-6">
                <div className="flex items-center gap-3 sm:gap-4 text-white/80">
                  <div className="p-2 sm:p-3 bg-white/5 rounded-lg sm:rounded-xl flex-shrink-0">
                    <Info className="w-5 sm:w-6 h-5 sm:h-6" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-lg sm:text-xl font-medium">System</h3>
                    <p className="text-xs sm:text-sm text-white/50">Device information</p>
                  </div>
                </div>
                <div className="space-y-3 sm:space-y-4">
                  <div className="flex items-center justify-between p-3 sm:p-4 bg-white/5 rounded-lg sm:rounded-xl border border-white/10 gap-2">
                    <span className="text-white/80 text-sm sm:text-base">Version</span>
                    <span className="text-white/50 font-mono text-xs sm:text-sm flex-shrink-0">v1.0.2</span>
                  </div>
                  <div className="flex items-center justify-between p-3 sm:p-4 bg-white/5 rounded-lg sm:rounded-xl border border-white/10 gap-2">
                    <span className="text-white/80 text-sm sm:text-base">Last Sync</span>
                    <span className="text-white/50 font-mono text-xs sm:text-sm flex-shrink-0">Just now</span>
                  </div>
                  <div className="flex items-center justify-between p-3 sm:p-4 bg-white/5 rounded-lg sm:rounded-xl border border-white/10 gap-2">
                    <span className="text-white/80 text-sm sm:text-base">Sensor Status</span>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                      <span className="text-green-500 text-xs sm:text-sm font-medium">Online</span>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          ) : (
            /* Main Dashboard Content */
            <div className="flex-1 grid grid-cols-1 md:grid-cols-12 gap-4 sm:gap-6 md:gap-8 overflow-y-auto md:overflow-hidden">
              {/* Left Column: Primary Status */}
              <div className="col-span-1 md:col-span-7 flex flex-col justify-center">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={currentReading.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    transition={{ duration: 0.5 }}
                    className="space-y-6 sm:space-y-8"
                  >
                    <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6 sm:gap-8 md:gap-12">
                      <AQIIndicator value={currentReading.aqi || 0} size="lg" />
                      
                      <div className="flex flex-col gap-2">
                        <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-display leading-tight text-white text-center sm:text-left">
                          {currentReading.message || "Air quality is good."}
                        </h2>
                        <p className="text-sm sm:text-base md:text-lg text-white/60 font-light leading-relaxed text-center sm:text-left">
                          Breathing clean air improves cognitive function and overall well-being.
                        </p>
                      </div>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Right Column: Outdoor Widget */}
              <div className="col-span-1 md:col-span-5 flex flex-col justify-start items-stretch md:items-end">
                {outdoorReading && (
                  <div className="glass-panel-dark rounded-2xl sm:rounded-3xl p-5 sm:p-8 w-full max-w-sm transform hover:scale-105 transition-transform duration-500">
                    <div className="flex items-center justify-between mb-4 sm:mb-6 gap-2">
                      <div className="flex items-center gap-2 sm:gap-3 min-w-0">
                        <div className="p-2 bg-white/10 rounded-lg flex-shrink-0">
                          <CloudFog className="w-5 sm:w-6 h-5 sm:h-6 text-white/90" />
                        </div>
                        <div className="min-w-0">
                          <h3 className="text-base sm:text-lg text-white font-bold">Outdoor</h3>
                          <p className="text-xs text-white/50 uppercase tracking-widest">Live Updates</p>
                        </div>
                      </div>
                      <span className="text-xs font-mono text-white/30 flex-shrink-0">
                        {formatTime(time)}
                      </span>
                    </div>

                    <div className="flex justify-between items-end gap-3 sm:gap-4">
                      <div className="flex flex-col">
                        <span className="text-xs sm:text-sm text-white/50 mb-1">Temperature</span>
                        <span className="text-2xl sm:text-4xl font-mono font-bold">
                          {convertTemp(outdoorReading.temperature)?.toFixed(1)}°
                        </span>
                      </div>
                      
                      <div className="h-8 sm:h-12 w-px bg-white/10" />

                      <div className="flex flex-col items-end">
                        <span className="text-xs sm:text-sm text-white/50 mb-1">AQI</span>
                        <AQIIndicator value={outdoorReading.aqi || 0} size="sm" showLabel={false} />
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Bottom Metrics Grid - Only show in Dashboard View */}
          {view === 'dashboard' && (
            <div className="w-full">
              <AnimatePresence mode="wait">
                <motion.div 
                  key={currentReading.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.5, delay: 0.2 }}
                  className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-3 lg:grid-cols-6 gap-2 sm:gap-3 md:gap-4"
                >
                  <MetricCard 
                    label="Temp" 
                    value={convertTemp(currentReading.temperature)?.toFixed(1) || "--"} 
                    unit={`°${tempUnit}`} 
                    icon={<Thermometer className="w-5 h-5" />} 
                  />
                  <MetricCard 
                    label="Humidity" 
                    value={currentReading.humidity?.toFixed(0) || "--"} 
                    unit="%" 
                    icon={<Droplets className="w-5 h-5" />} 
                  />
                  <MetricCard 
                    label="CO2" 
                    value={currentReading.co2?.toFixed(0) || "--"} 
                    unit="ppm" 
                    icon={<Wind className="w-5 h-5" />} 
                    className={currentReading.co2 && currentReading.co2 > 1000 ? "border-yellow-500/50 bg-yellow-500/10" : ""}
                  />
                  <MetricCard 
                    label="TVOC" 
                    value={currentReading.tvoc?.toFixed(0) || "--"} 
                    unit="ppb" 
                    icon={<Atom className="w-5 h-5" />} 
                  />
                  <MetricCard 
                    label="PM 2.5" 
                    value={currentReading.pm25?.toFixed(1) || "--"} 
                    unit="µg/m³" 
                    icon={<Activity className="w-5 h-5" />} 
                  />
                  <MetricCard 
                    label="PM 10" 
                    value={currentReading.pm10?.toFixed(1) || "--"} 
                    unit="µg/m³" 
                    icon={<CloudRain className="w-5 h-5" />} 
                  />
                </motion.div>
              </AnimatePresence>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
