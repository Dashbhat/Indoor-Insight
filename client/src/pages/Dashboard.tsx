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
  Ruler
} from "lucide-react";

export default function Dashboard() {
  const { data: readings, isLoading, isError } = useLatestReadings();
  const [activeIndex, setActiveIndex] = useState(0);
  const [isAutoScroll, setIsAutoScroll] = useState(true);
  const [view, setView] = useState<'dashboard' | 'settings'>('dashboard');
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
    <div className="flex w-full h-screen bg-black overflow-hidden font-body text-white">
      {/* Sidebar Navigation */}
      <nav className="w-24 h-full z-50 flex flex-col items-center py-8 glass-panel border-r border-white/10 relative">
        <div className="mb-12">
          <button 
            onClick={() => {
              setView('dashboard');
              setIsAutoScroll(true);
            }}
            className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center hover:bg-primary/30 transition-colors"
          >
            <Activity className="w-6 h-6 text-primary" />
          </button>
        </div>

        <div className="flex flex-col gap-6 w-full px-4">
          {indoorReadings.map((reading, idx) => (
            <button
              key={reading.id}
              onClick={() => {
                setView('dashboard');
                setActiveIndex(idx);
                setIsAutoScroll(false);
              }}
              className={clsx(
                "w-full aspect-square rounded-2xl flex items-center justify-center transition-all duration-300 group relative",
                (view === 'dashboard' && idx === activeIndex)
                  ? "bg-white/20 text-white shadow-lg shadow-white/5" 
                  : "text-white/40 hover:text-white hover:bg-white/10"
              )}
            >
              {getLocationIcon(reading.locationName)}
              {(view === 'dashboard' && idx === activeIndex) && (
                <div className="absolute left-0 w-1 h-8 bg-primary rounded-r-full -ml-4" />
              )}
              <div className="absolute left-full ml-4 px-2 py-1 bg-black/80 rounded-md text-xs whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50">
                {reading.locationName}
              </div>
            </button>
          ))}
        </div>

        <div className="mt-auto flex flex-col gap-6 items-center">
          <button
            onClick={() => setView('settings')}
            className={clsx(
              "w-12 h-12 rounded-2xl flex items-center justify-center transition-all duration-300 group relative",
              view === 'settings'
                ? "bg-white/20 text-white" 
                : "text-white/40 hover:text-white hover:bg-white/10"
            )}
          >
            <SettingsIcon className="w-6 h-6" />
            {view === 'settings' && (
              <div className="absolute left-0 w-1 h-8 bg-primary rounded-r-full -ml-6" />
            )}
            <div className="absolute left-full ml-4 px-2 py-1 bg-black/80 rounded-md text-xs whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50">
              Settings
            </div>
          </button>

          <button
            onClick={() => {
              setView('dashboard');
              setIsAutoScroll(!isAutoScroll);
            }}
            className={clsx(
              "w-12 h-12 rounded-full flex items-center justify-center transition-all duration-300 border",
              (isAutoScroll && view === 'dashboard')
                ? "bg-primary/20 border-primary/50 text-primary" 
                : "bg-transparent border-white/10 text-white/40 hover:text-white hover:border-white/30"
            )}
            title={isAutoScroll ? "Auto-scroll ON" : "Auto-scroll OFF"}
          >
            {(isAutoScroll && view === 'dashboard') ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 pl-0.5" />}
          </button>
        </div>
      </nav>

      {/* Main Content Area */}
      <div className="flex-1 relative h-full">
        {/* Dynamic Background */}
        <div className="absolute inset-0 z-0">
          <img 
            src="https://images.unsplash.com/photo-1497366216548-37526070297c?q=80&w=2301&auto=format&fit=crop" 
            alt="Background" 
            className="w-full h-full object-cover opacity-40 blur-sm scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent" />
        </div>

        <div className="relative z-10 w-full h-full flex flex-col p-8 lg:p-12">
          
          {/* Header Bar */}
          <header className="flex justify-between items-start mb-12">
            <div className="flex flex-col">
              <h1 className="text-6xl font-display font-bold tracking-tight text-white mb-2">
                {view === 'settings' ? 'Settings' : 'Air Quality'}
              </h1>
              <div className="flex items-center gap-3 text-white/70">
                {view === 'settings' ? (
                  <div className="flex items-center gap-2">
                    <SettingsIcon className="w-5 h-5" />
                    <span className="text-xl tracking-wide">System Configuration</span>
                  </div>
                ) : (
                  <>
                    <MapPin className="w-5 h-5" />
                    <span className="text-xl tracking-wide">{currentReading.locationName}</span>
                    {!isAutoScroll && (
                      <span className="text-xs px-2 py-0.5 rounded-full bg-white/10 border border-white/10">Manual Mode</span>
                    )}
                  </>
                )}
              </div>
            </div>

            <div className="flex flex-col items-end">
              <div className="text-6xl font-mono font-medium tracking-tight">
                {formatTime(time)}
              </div>
              <div className="text-xl text-white/60 font-medium">
                {formatDate(time)}
              </div>
            </div>
          </header>

          {view === 'settings' ? (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl"
            >
              <div className="glass-panel rounded-2xl p-8 flex flex-col gap-6">
                <div className="flex items-center gap-4 text-white/80">
                  <div className="p-3 bg-white/5 rounded-xl">
                    <Ruler className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-xl font-medium">Units</h3>
                    <p className="text-sm text-white/50">Measurement preferences</p>
                  </div>
                </div>
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 bg-white/5 rounded-xl border border-white/10">
                    <span className="text-white/80">Temperature</span>
                    <div className="flex bg-black/20 rounded-lg p-1">
                      <button className="px-3 py-1 rounded-md bg-white/20 text-white text-sm font-medium">°F</button>
                      <button className="px-3 py-1 rounded-md text-white/50 text-sm font-medium hover:text-white">°C</button>
                    </div>
                  </div>
                  <div className="flex items-center justify-between p-4 bg-white/5 rounded-xl border border-white/10">
                    <span className="text-white/80">Particles</span>
                    <div className="flex bg-black/20 rounded-lg p-1">
                      <button className="px-3 py-1 rounded-md bg-white/20 text-white text-sm font-medium">µg/m³</button>
                    </div>
                  </div>
                </div>
              </div>

              <div className="glass-panel rounded-2xl p-8 flex flex-col gap-6">
                <div className="flex items-center gap-4 text-white/80">
                  <div className="p-3 bg-white/5 rounded-xl">
                    <Palette className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-xl font-medium">Appearance</h3>
                    <p className="text-sm text-white/50">Display customization</p>
                  </div>
                </div>
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 bg-white/5 rounded-xl border border-white/10">
                    <span className="text-white/80">Theme</span>
                    <div className="flex bg-black/20 rounded-lg p-1">
                      <button className="px-3 py-1 rounded-md bg-white/20 text-white text-sm font-medium">Dark</button>
                      <button className="px-3 py-1 rounded-md text-white/50 text-sm font-medium hover:text-white">Light</button>
                    </div>
                  </div>
                  <div className="flex items-center justify-between p-4 bg-white/5 rounded-xl border border-white/10">
                    <span className="text-white/80">Glass Effect</span>
                    <div className="w-12 h-6 bg-primary/20 rounded-full relative cursor-pointer border border-primary/50">
                      <div className="absolute right-1 top-1 w-4 h-4 bg-primary rounded-full shadow-sm" />
                    </div>
                  </div>
                </div>
              </div>

              <div className="glass-panel rounded-2xl p-8 flex flex-col gap-6">
                <div className="flex items-center gap-4 text-white/80">
                  <div className="p-3 bg-white/5 rounded-xl">
                    <Info className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-xl font-medium">System</h3>
                    <p className="text-sm text-white/50">Device information</p>
                  </div>
                </div>
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 bg-white/5 rounded-xl border border-white/10">
                    <span className="text-white/80">Version</span>
                    <span className="text-white/50 font-mono">v1.0.2</span>
                  </div>
                  <div className="flex items-center justify-between p-4 bg-white/5 rounded-xl border border-white/10">
                    <span className="text-white/80">Last Sync</span>
                    <span className="text-white/50 font-mono">Just now</span>
                  </div>
                  <div className="flex items-center justify-between p-4 bg-white/5 rounded-xl border border-white/10">
                    <span className="text-white/80">Sensor Status</span>
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                      <span className="text-green-500 text-sm font-medium">Online</span>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          ) : (
            /* Main Dashboard Content */
            <div className="flex-1 grid grid-cols-12 gap-8">
              {/* Left Column: Primary Status */}
              <div className="col-span-12 lg:col-span-7 flex flex-col justify-center">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={currentReading.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    transition={{ duration: 0.5 }}
                    className="space-y-8"
                  >
                    <div className="flex items-center gap-12">
                      <AQIIndicator value={currentReading.aqi || 0} size="xl" />
                      
                      <div className="flex flex-col gap-2 max-w-lg">
                        <h2 className="text-4xl md:text-5xl font-display leading-tight text-white">
                          {currentReading.message || "Air quality is good."}
                        </h2>
                        <p className="text-lg text-white/60 font-light leading-relaxed">
                          Breathing clean air improves cognitive function and overall well-being.
                        </p>
                      </div>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Right Column: Outdoor Widget */}
              <div className="col-span-12 lg:col-span-5 flex flex-col justify-start items-end">
                {outdoorReading && (
                  <div className="glass-panel-dark rounded-3xl p-8 w-full max-w-sm transform hover:scale-105 transition-transform duration-500">
                    <div className="flex items-center justify-between mb-6">
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-white/10 rounded-lg">
                          <CloudFog className="w-6 h-6 text-white/90" />
                        </div>
                        <div>
                          <h3 className="text-lg text-white font-bold">Outdoor</h3>
                          <p className="text-xs text-white/50 uppercase tracking-widest">Live Updates</p>
                        </div>
                      </div>
                      <span className="text-xs font-mono text-white/30">
                        {formatTime(time)}
                      </span>
                    </div>

                    <div className="flex justify-between items-end">
                      <div className="flex flex-col">
                        <span className="text-sm text-white/50 mb-1">Temperature</span>
                        <span className="text-4xl font-mono font-bold">
                          {outdoorReading.temperature?.toFixed(1)}°
                        </span>
                      </div>
                      
                      <div className="h-12 w-px bg-white/10 mx-4" />

                      <div className="flex flex-col items-end">
                        <span className="text-sm text-white/50 mb-1">AQI</span>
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
            <div className="mt-auto pt-12">
              <AnimatePresence mode="wait">
                <motion.div 
                  key={currentReading.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.5, delay: 0.2 }}
                  className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4"
                >
                  <MetricCard 
                    label="Temp" 
                    value={currentReading.temperature?.toFixed(1) || "--"} 
                    unit="°F" 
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
