import { useNavigate, useLocation, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Image as ImageIcon, ZoomIn, ClipboardList } from 'lucide-react';
import { useState, useEffect } from 'react';
import axios from 'axios';

interface ProgressEntry {
  id: number;
  project_id: number;
  entry_date: string;
  percentage: number;
  description: string;
  notes?: string;
  photos?: string[];
  projectTitle?: string;
}

export default function ProjectProgressEntry() {
  const navigate = useNavigate();
  const location = useLocation();
  const { entryId } = useParams<{ entryId: string }>();
  const projectTitle = location.state?.projectTitle || 'Untitled Project';

  const [entry, setEntry] = useState<ProgressEntry | null>(null);
  const [selectedPhoto, setSelectedPhoto] = useState<string | null>(null);

  // ✅ Fetch the entry from the backend if it's not passed via state
  useEffect(() => {
    const fetchEntry = async () => {
      try {
        const response = await axios.get(`http://localhost:5000/api/projects/progress/${entryId}`);
        if (response.data.success) {
          setEntry(response.data.entry);
        } else {
          console.error('Failed to fetch entry:', response.data.message);
          navigate(-1);
        }
      } catch (err) {
        console.error('Error fetching progress entry:', err);
        navigate(-1);
      }
    };

    if (!entry && entryId) fetchEntry();
  }, [entryId, navigate, entry]);

  // Handle missing entry
  if (!entry) {
    return (
      <div className="h-screen flex items-center justify-center text-gray-600">
        Loading project progress entry...
      </div>
    );
  }

  const handleGoBack = () => navigate(-1);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
  };

  const photos = Array.isArray(entry.photos) ? entry.photos : [];

  return (
    <div className="h-screen bg-gray-50 flex flex-col overflow-hidden">
      <div className="max-w-7xl mx-auto px-6 py-6 flex-1 flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <motion.img
            src="/Logo for dashboard copy.png"
            alt="TRI-STONE Construction Services"
            className="h-10 sm:h-12"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
          />

          <motion.h1
            className="text-2xl font-bold text-gray-900"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            Project Progress Entry
          </motion.h1>

          <motion.button
            onClick={handleGoBack}
            className="bg-[#FA5426] hover:bg-[#E94A1F] text-white rounded-full px-6 py-2 font-bold text-sm uppercase tracking-wide shadow-md transition-all duration-200"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
          >
            GO BACK
          </motion.button>
        </div>

        {/* Project Info */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
          <InfoCard label="Project Title" value={projectTitle} />
          <InfoCard label="Date" value={formatDate(entry.entry_date)} />
          <InfoCard label="Progress" value={`${entry.percentage ?? 0}% Completed`} accent />
        </div>

        {/* Main Content */}
        <motion.div
          className="bg-white rounded-xl shadow-md border-2 border-gray-200 flex-1 flex flex-col md:flex-row overflow-hidden"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          {/* Left - Description and Notes */}
          <div className="flex-1 p-6 overflow-y-auto custom-scrollbar">
            <Section title="Progress Description">
              <p className="text-gray-700 leading-relaxed text-justify whitespace-pre-line">
                {entry.description || 'No description provided.'}
              </p>
            </Section>

            {entry.notes && (
              <Section title="Notes">
                <div className="bg-yellow-50 border border-yellow-200 p-4 rounded-lg text-gray-700 leading-relaxed">
                  <ClipboardList className="inline-block mr-2 w-5 h-5 text-yellow-600" />
                  {entry.notes}
                </div>
              </Section>
            )}
          </div>

          {/* Right - Photos */}
          <div className="md:w-2/5 border-l-2 border-gray-200 p-6 overflow-y-auto custom-scrollbar bg-gray-50">
            <Section title="Progress Photos">
              {photos.length > 0 ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {photos.map((photo, idx) => (
                    <motion.div
                      key={idx}
                      className="relative aspect-square rounded-lg overflow-hidden cursor-pointer group shadow-sm"
                      whileHover={{ scale: 1.05 }}
                      onClick={() => setSelectedPhoto(photo)}
                    >
                      <img
                        src={photo}
                        alt={`Photo ${idx + 1}`}
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
                      />
                      <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-40 flex items-center justify-center transition-all">
                        <ZoomIn className="w-6 h-6 text-white opacity-0 group-hover:opacity-100" />
                      </div>
                    </motion.div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-10 text-gray-400">
                  <ImageIcon className="w-12 h-12 mx-auto mb-3 opacity-50" />
                  <p>No photos uploaded yet</p>
                </div>
              )}
            </Section>
          </div>
        </motion.div>
      </div>

      {/* Photo Modal */}
      {selectedPhoto && (
        <motion.div
          className="fixed inset-0 bg-black bg-opacity-90 z-50 flex items-center justify-center p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          onClick={() => setSelectedPhoto(null)}
        >
          <motion.div
            className="relative max-w-6xl max-h-[90vh] w-full"
            initial={{ scale: 0.8 }}
            animate={{ scale: 1 }}
            onClick={(e) => e.stopPropagation()}
          >
            <img src={selectedPhoto} alt="Full preview" className="w-full h-full object-contain rounded-lg" />
            <button
              onClick={() => setSelectedPhoto(null)}
              className="absolute top-4 right-4 bg-white bg-opacity-20 hover:bg-opacity-30 rounded-full p-3 text-white"
            >
              ✕
            </button>
          </motion.div>
        </motion.div>
      )}

      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 8px; }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #FDB022;
          border-radius: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: #f3f4f6;
        }
      `}</style>
    </div>
  );
}

function InfoCard({ label, value, accent = false }: { label: string; value: string; accent?: boolean }) {
  return (
    <motion.div
      className={`bg-white border-2 rounded-xl shadow-sm p-4 flex flex-col justify-center ${
        accent ? 'border-[#FDB022]' : 'border-gray-200'
      }`}
      whileHover={{ scale: 1.02 }}
    >
      <span className="text-sm text-gray-500">{label}</span>
      <span className="text-lg font-bold text-gray-900">{value}</span>
    </motion.div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="mb-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-3">{title}</h3>
      {children}
    </div>
  );
}
