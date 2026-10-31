"use client"

import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import L from "leaflet";
import { motion } from "framer-motion";
import { Navigation, MapPin, Sun, Moon } from "lucide-react";
import { useState, useEffect } from "react";
import "leaflet/dist/leaflet.css";

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function getSafeImageSrc(src?: string): string | null {
  if (!src || typeof src !== "string") return null;
  if (src.startsWith("/") || /^https?:\/\//i.test(src)) {
    return src;
  }
  return null;
}

// تنظیم آیکون سفارشی برای شرکت
const companyIcon = new L.Icon({
  iconUrl: '/map_icon.png',
  iconSize: [40, 40],
  iconAnchor: [20, 40],
  popupAnchor: [0, -40],
});

// تنظیم آیکون سفارشی برای پروژه‌ها با label (ایمن‌شده در برابر XSS)
const createProjectIconWithLabel = (title: string, isDark: boolean) => {
  const safeTitle = escapeHtml(title || "");
  const imgFilter = isDark ? "brightness(0) invert(1)" : "brightness(0)";
  return L.divIcon({
    html: `
      <div class="project-marker-container">
        <div class="project-label">
          <span>${safeTitle}</span>
        </div>
        <div class="project-icon">
          <img src="/project_icon.png" alt="Project" width="60" height="60" style="filter: ${imgFilter};" />
        </div>
      </div>
    `,
    className: 'custom-project-marker',
    iconSize: [120, 80],
    iconAnchor: [60, 75],
    popupAnchor: [0, -75],
  });
};

interface Project {
  id: string;
  title: string;
  slug: string;
  location: string;
  latitude: number;
  longitude: number;
  category_name: string;
  main_image?: string;
  description?: string;
}

export default function MapComponent() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [mapStyle, setMapStyle] = useState<'dark' | 'voyager'>('dark');

  const cartoKey = process.env.NEXT_PUBLIC_CARTO_API_KEY;
  const keyQuery = cartoKey ? `?key=${encodeURIComponent(cartoKey)}` : '';
  const tileUrl =
    mapStyle === 'dark'
      ? `https://{s}.basemaps.cartocdn.com/rastertiles/dark_all/{z}/{x}/{y}{r}.png${keyQuery}`
      : `https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png${keyQuery}`;

  // بارگذاری پروژه‌ها
  useEffect(() => {
    const fetchProjects = async () => {
      try {
        const response = await fetch('/api/projects?status=published&limit=500');

        if (response.ok) {
          const data = await response.json();
          const list = Array.isArray(data.projects) ? data.projects : [];

          // فیلتر پروژه‌هایی که مختصات معتبر دارند
          const projectsWithCoords = list
            .filter((project: any) => {
              const lat = parseFloat(project.latitude);
              const lng = parseFloat(project.longitude);
              return (
                !isNaN(lat) &&
                !isNaN(lng) &&
                project.latitude !== null &&
                project.longitude !== null
              );
            })
            .map((project: any) => ({
              ...project,
              id: project.id || project._id,
              latitude: parseFloat(project.latitude),
              longitude: parseFloat(project.longitude),
            }));

          setProjects(projectsWithCoords);
        }
      } catch {
        console.error('خطا در بارگذاری پروژه‌های نقشه');
      } finally {
        setLoading(false);
      }
    };

    fetchProjects();
  }, []);

  // Function to open navigation to our location
  const openNavigation = () => {
    const latitude = 37.207081;
    const longitude = 50.009315;

    // Check if user is on mobile device
    const isMobileDevice = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);

    if (isMobileDevice) {
      const iosUrl = `maps://maps.google.com/maps?daddr=${latitude},${longitude}&ll=`;
      const androidUrl = `geo:${latitude},${longitude}?q=${latitude},${longitude}(Hi Architect Company)`;

      if (/iPad|iPhone|iPod/.test(navigator.userAgent)) {
        window.open(iosUrl, '_blank', 'noopener,noreferrer');
        setTimeout(() => {
          window.open(`https://www.google.com/maps/dir/?api=1&destination=${latitude},${longitude}`, '_blank', 'noopener,noreferrer');
        }, 1000);
      } else {
        window.open(androidUrl, '_blank', 'noopener,noreferrer');
        setTimeout(() => {
          window.open(`https://www.google.com/maps/dir/?api=1&destination=${latitude},${longitude}`, '_blank', 'noopener,noreferrer');
        }, 1000);
      }
    } else {
      // Desktop - open Google Maps directions
      window.open(`https://www.google.com/maps/dir/?api=1&destination=${latitude},${longitude}`, '_blank', 'noopener,noreferrer');
    }
  };

  // تابع رفتن به صفحه پروژه
  const goToProject = (slug: string) => {
    if (!slug) return;
    window.open(`/project/${encodeURIComponent(slug)}`, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="relative h-full w-full">
      <MapContainer
        center={[37.205996, 50.013413]}
        zoom={15}
        style={{ height: "100%", width: "100%" }}
        className={`custom-gold-city-map ${mapStyle === 'dark' ? 'map-theme-dark' : 'map-theme-voyager'}`}
        zoomControl={false}
      >
        {/* Carto map tiles (supports retina @2x & clean dark/voyager switching) */}
        <TileLayer
          key={mapStyle}
          url={tileUrl}
          subdomains={['a', 'b', 'c', 'd']}
          attribution="&copy; <a href='https://www.openstreetmap.org/copyright'>OpenStreetMap</a> contributors &copy; <a href='https://carto.com/attributions'>CARTO</a>"
        />

        {/* مارکر شرکت */}
        <Marker position={[37.207081, 50.009315]} icon={companyIcon}>
          <Popup>
            <div className="text-center">
              <h3 className="font-bold text-lg text-yellow-500" style={{ fontFamily: 'Morabba, Vazirmatn, sans-serif' }}>شرکت های آرشیتکت</h3>
              <p className="text-sm text-white" style={{ fontFamily: 'Morabba, Vazirmatn, sans-serif' }}>لاهیجان، میدان بسیج، پلاک ۱</p>
            </div>
          </Popup>
        </Marker>

        {/* مارکرهای پروژه‌ها */}
        {projects.map((project) => {
          const safeMainImage = getSafeImageSrc(project.main_image);
          return (
            <Marker
              key={project.id}
              position={[project.latitude, project.longitude]}
              icon={createProjectIconWithLabel(project.title, mapStyle === 'dark')}
            >
              <Popup className="custom-popup">
                <div className="w-60 sm:w-64 md:w-72 bg-gradient-to-br from-gray-900/95 via-gray-800/95 to-black/95 backdrop-blur-sm rounded-2xl overflow-hidden shadow-2xl border border-yellow-500/30 ring-1 ring-yellow-500/10">
                  {/* Project Image */}
                  <div className="relative h-28 sm:h-32 overflow-hidden">
                    {safeMainImage ? (
                      <>
                        <img
                          src={safeMainImage}
                          alt={project.title}
                          className="w-full h-full object-cover transition-transform duration-500 hover:scale-110"
                        />
                        {/* Glass effect overlay */}
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent"></div>
                      </>
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-yellow-600/30 to-yellow-800/20 flex items-center justify-center backdrop-blur-sm">
                        <div className="text-center">
                          <div className="w-10 h-10 sm:w-12 sm:h-12 mx-auto mb-2 rounded-full bg-yellow-500/30 flex items-center justify-center border border-yellow-500/50 backdrop-blur-sm">
                            <MapPin className="w-5 h-5 sm:w-6 sm:h-6 text-yellow-400" />
                          </div>
                          <p className="text-xs text-yellow-300 font-medium" style={{ fontFamily: 'Morabba, Vazirmatn, sans-serif' }}>تصویر پروژه</p>
                        </div>
                      </div>
                    )}

                    {/* Project title overlay */}
                    <div className="absolute bottom-2 left-2 right-2">
                      <h3 className="font-bold text-sm sm:text-base md:text-lg text-white drop-shadow-2xl leading-tight text-center" style={{ fontFamily: 'Morabba, Vazirmatn, sans-serif' }}>
                        {project.title}
                      </h3>
                    </div>
                  </div>

                  {/* Content - Only Button */}
                  <div className="p-3 sm:p-4">
                    <button
                      type="button"
                      onClick={() => goToProject(project.slug)}
                      className="w-full bg-gradient-to-r from-yellow-500 via-yellow-600 to-yellow-500 hover:from-yellow-600 hover:via-yellow-700 hover:to-yellow-600 text-black text-xs sm:text-sm font-bold py-2.5 sm:py-3 px-3 sm:px-4 rounded-lg sm:rounded-xl transition-all duration-300 transform hover:scale-105 hover:shadow-2xl hover:shadow-yellow-500/40 flex items-center justify-center gap-2 sm:gap-3 border border-yellow-400/50 backdrop-blur-sm relative overflow-hidden group"
                    >
                      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent transform -skew-x-12 -translate-x-full group-hover:translate-x-full transition-transform duration-700"></div>

                      <span className="relative z-10" style={{ fontFamily: 'Morabba, Vazirmatn, sans-serif' }}>مشاهده پروژه</span>
                      <svg className="w-4 h-4 sm:w-5 sm:h-5 relative z-10 transition-transform group-hover:translate-x-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 7l5 5-5 5M6 12h12" />
                      </svg>
                    </button>
                  </div>
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>

      {/* Navigation, Map Theme Toggle & Info Buttons */}
      <div className="absolute top-4 right-4 z-[1000] flex flex-col gap-2">
        <motion.button
          type="button"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={openNavigation}
          className="flex items-center gap-2 rounded-lg bg-black/85 backdrop-blur-sm border border-yellow-500/50 px-3 py-2 text-sm font-medium text-yellow-500 hover:bg-yellow-500/10 hover:border-yellow-500 transition-all duration-300 shadow-lg hover:shadow-yellow-500/20"
        >
          <Navigation className="h-4 w-4" />
          مسیریابی
        </motion.button>

        <motion.button
          type="button"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setMapStyle(prev => (prev === 'dark' ? 'voyager' : 'dark'))}
          className="flex items-center gap-2 rounded-lg bg-black/85 backdrop-blur-sm border border-gray-600/60 px-3 py-2 text-xs font-medium text-gray-200 hover:border-yellow-500/50 hover:text-yellow-400 transition-all duration-300 shadow-lg"
          title="تغییر ظاهر نقشه"
        >
          {mapStyle === 'dark' ? (
            <>
              <Sun className="h-4 w-4 text-yellow-400" />
              نمای روز (Voyager)
            </>
          ) : (
            <>
              <Moon className="h-4 w-4 text-yellow-400" />
              نمای تیره و طلایی
            </>
          )}
        </motion.button>

        {loading ? (
          <div className="flex items-center gap-2 rounded-lg bg-black/85 backdrop-blur-sm border border-gray-500/50 px-3 py-2 text-sm font-medium text-gray-400">
            <div className="w-4 h-4 border-2 border-gray-400 border-t-transparent rounded-full animate-spin"></div>
            بارگذاری...
          </div>
        ) : (
          <div className="flex items-center gap-2 rounded-lg bg-black/85 backdrop-blur-sm border border-blue-500/50 px-3 py-2 text-sm font-medium text-blue-400">
            <MapPin className="h-4 w-4" />
            {projects.length} پروژه
          </div>
        )}
      </div>

      {/* Subtle border frame */}
      <div className="absolute inset-0 pointer-events-none rounded-xl border border-yellow-500/25 shadow-inner" />

      {/* Scoped global styles for Leaflet map */}
      <style jsx global>{`
        .custom-gold-city-map {
          background: #121212;
        }

        .custom-gold-city-map.map-theme-voyager {
          background: #f8f5f0;
        }

        /* Clean, crisp black & warm-gold tint on dark_all tiles (no green hue-rotate or extreme saturation) */
        .custom-gold-city-map.map-theme-dark .leaflet-tile-pane {
          filter: brightness(1.2) contrast(1.12) sepia(0.35) saturate(1.45);
          -webkit-filter: brightness(1.2) contrast(1.12) sepia(0.35) saturate(1.45);
        }

        /* Natural crisp Voyager tiles with zero color distortion */
        .custom-gold-city-map.map-theme-voyager .leaflet-tile-pane {
          filter: none;
          -webkit-filter: none;
        }

        .custom-gold-city-map .leaflet-tile {
          filter: none !important;
          -webkit-filter: none !important;
          mix-blend-mode: normal !important;
          opacity: 1 !important;
        }

        /* Marker glow: golden glow on dark map, dark+gold contrast halo on light Voyager map */
        .custom-gold-city-map.map-theme-dark .leaflet-marker-icon {
          filter: drop-shadow(0 0 12px rgba(255, 204, 0, 0.85)) drop-shadow(0 4px 8px rgba(0, 0, 0, 0.7));
          transition: transform 0.3s ease, filter 0.3s ease;
        }

        .custom-gold-city-map.map-theme-voyager .leaflet-marker-icon {
          filter: drop-shadow(0 2px 4px rgba(0, 0, 0, 0.9)) drop-shadow(0 0 6px rgba(0, 0, 0, 0.75));
          transition: transform 0.3s ease, filter 0.3s ease;
        }

        .custom-gold-city-map .leaflet-marker-icon:hover {
          filter: drop-shadow(0 0 20px rgba(255, 204, 0, 1)) drop-shadow(0 6px 12px rgba(0, 0, 0, 0.8));
        }

        /* Project marker with label styling */
        .custom-project-marker {
          background: none !important;
          border: none !important;
        }

        .project-marker-container {
          position: relative;
          display: flex;
          flex-direction: column;
          align-items: center;
          width: 120px;
        }

        .project-label {
          background: linear-gradient(135deg, rgba(0, 0, 0, 0.92), rgba(26, 26, 26, 0.92));
          color: #FFCC00;
          padding: 4px 8px;
          border-radius: 4px;
          font-size: 10px;
          font-weight: bold;
          font-family: 'Morabba', 'Vazirmatn', sans-serif;
          white-space: nowrap;
          text-align: center;
          border: 1px solid rgba(255, 204, 0, 0.5);
          backdrop-filter: blur(5px);
          margin-bottom: 5px;
          max-width: 110px;
          overflow: hidden;
          text-overflow: ellipsis;
          transition: all 0.3s ease;
        }

        .project-label:hover {
          background: linear-gradient(135deg, rgba(255, 204, 0, 0.95), rgba(255, 215, 0, 0.95));
          color: #000;
          transform: translateY(-2px);
        }

        .project-icon img {
          width: 60px;
          height: 60px;
          object-fit: contain;
          display: block;
        }

        @media only screen and (max-width: 768px) {
          .project-label {
            font-size: 9px;
            padding: 3px 6px;
            max-width: 90px;
          }

          .project-marker-container {
            width: 100px;
          }

          .project-icon img {
            width: 45px;
            height: 45px;
          }
        }

        /* Default company popup styling - dark with gold accents */
        .custom-gold-city-map .leaflet-popup-content-wrapper {
          background: linear-gradient(135deg, #000000, #1a1a1a);
          color: #FFCC00;
          border: 2px solid rgba(255, 204, 0, 0.5);
          border-radius: 12px;
          font-weight: 700;
          box-shadow: 0 8px 32px rgba(0, 0, 0, 0.8), 0 0 20px rgba(255, 204, 0, 0.2);
        }

        .custom-gold-city-map .leaflet-popup-tip {
          background: #1a1a1a;
          border: 1px solid rgba(255, 204, 0, 0.5);
        }

        /* Project custom card popup overrides */
        .custom-popup .leaflet-popup-content-wrapper {
          background: transparent !important;
          border-radius: 0 !important;
          box-shadow: none !important;
          padding: 0 !important;
          overflow: hidden;
          border: none !important;
          max-width: 280px !important;
        }

        .custom-popup .leaflet-popup-content {
          margin: 0 !important;
          padding: 0 !important;
          background: transparent !important;
          border-radius: 0 !important;
          overflow: visible !important;
          width: auto !important;
        }

        .custom-popup .leaflet-popup-tip {
          background: rgba(31, 41, 55, 0.95) !important;
          border: 1px solid rgba(234, 179, 8, 0.3) !important;
          box-shadow: 0 4px 20px rgba(0, 0, 0, 0.5) !important;
        }

        .custom-popup .leaflet-popup-close-button {
          background: rgba(0, 0, 0, 0.7) !important;
          color: #fff !important;
          font-size: 16px !important;
          font-weight: bold !important;
          border-radius: 50% !important;
          width: 22px !important;
          height: 22px !important;
          top: 6px !important;
          right: 6px !important;
          border: 1px solid rgba(234, 179, 8, 0.3) !important;
          backdrop-filter: blur(10px) !important;
          transition: all 0.3s ease !important;
          line-height: 1 !important;
        }

        .custom-popup .leaflet-popup-close-button:hover {
          background: rgba(234, 179, 8, 0.9) !important;
          color: #000 !important;
          transform: scale(1.1) !important;
        }

        @media (max-width: 768px) {
          .custom-popup .leaflet-popup-content-wrapper {
            max-width: 240px !important;
          }

          .custom-popup .leaflet-popup-close-button {
            width: 20px !important;
            height: 20px !important;
            font-size: 14px !important;
            top: 4px !important;
            right: 4px !important;
          }
        }

        /* Hide default Leaflet attribution/zoom bar per design */
        .custom-gold-city-map .leaflet-control-container {
          display: none;
        }
      `}</style>
    </div>
  );
}
