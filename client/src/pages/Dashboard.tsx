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
  Clock
} from "lucide-react";

export default function Dashboard() {
  const { data: readings, isLoading, isError } = useLatestReadings();
  const [activeIndex, setActiveIndex] = useState(0);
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
    if (indoorReadings.length <= 1) return;
    
    const interval = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % indoorReadings.length);
    }, 15000); // 15 seconds per slide

    return () => clearInterval(interval);
  }, [indoorReadings.length]);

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
    <div className="relative w-full h-screen bg-black overflow-hidden font-body text-white">
      {/* Dynamic Background */}
      <div className="absolute inset-0 z-0">
        {/* Unsplash image: Modern office interior with greenery */}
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
              Air Quality
            </h1>
            <div className="flex items-center gap-3 text-white/70">
              <MapPin className="w-5 h-5" />
              <span className="text-xl tracking-wide">{currentReading.locationName}</span>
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

        {/* Main Content Area */}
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

        {/* Bottom Metrics Grid */}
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

        {/* Carousel Indicators */}
        {indoorReadings.length > 1 && (
          <div className="absolute top-1/2 right-8 -translate-y-1/2 flex flex-col gap-4">
            {indoorReadings.map((_, idx) => (
              <div 
                key={idx}
                className={clsx(
                  "w-1.5 h-1.5 rounded-full transition-all duration-500",
                  idx === activeIndex ? "bg-white h-8" : "bg-white/20"
                )}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
