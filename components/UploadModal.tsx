import React, { useState } from 'react';
import { X, Upload, Video, Image as ImageIcon, Loader, CheckCircle } from 'lucide-react';
import { LiveSession } from '../types';

interface UploadModalProps {
  onClose: () => void;
  onUpload: (session: LiveSession) => void;
  userId: string;
}

const UploadModal: React.FC<UploadModalProps> = ({ onClose, onUpload, userId }) => {
  const [title, setTitle] = useState('');
  const [type, setType] = useState<'upload' | 'live'>('upload');
  const [isUploading, setIsUploading] = useState(false);
  const [fileSelected, setFileSelected] = useState(false);

  const handleSubmit = () => {
    if (!title) return;
    
    setIsUploading(true);
    
    // Simulate upload delay
    setTimeout(() => {
      const newSession: LiveSession = {
        id: `user-upload-${Date.now()}`,
        chefId: userId, // In a real app, this would be the actual user ID
        title: title,
        viewers: 0, // Starts with 0 viewers
        featuredItemId: 'm1', // Defaulting to an item for demo
        thumbnail: 'https://images.unsplash.com/photo-1556910103-1c02745a30bf?q=80&w=1000&auto=format&fit=crop' // Placeholder image for user upload
      };
      
      onUpload(newSession);
      setIsUploading(false);
      onClose();
    }, 2000);
  };

  return (
    <div className="fixed inset-0 z-[80] flex items-end sm:items-center justify-center pointer-events-none">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm pointer-events-auto" onClick={onClose}></div>
      <div className="bg-white w-full max-w-md rounded-t-2xl sm:rounded-2xl p-6 relative pointer-events-auto animate-slide-up">
        <button onClick={onClose} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 bg-gray-100 p-1 rounded-full">
          <X size={20} />
        </button>

        <h2 className="text-xl font-bold text-gray-800 mb-6">Create Content</h2>

        <div className="flex bg-gray-100 p-1 rounded-xl mb-6">
           <button 
             onClick={() => setType('upload')}
             className={`flex-1 py-2 rounded-lg text-sm font-bold flex items-center justify-center transition-all ${type === 'upload' ? 'bg-white text-green-700 shadow-sm' : 'text-gray-500'}`}
           >
             <Video size={16} className="mr-2" /> Upload Video
           </button>
           <button 
             onClick={() => setType('live')}
             className={`flex-1 py-2 rounded-lg text-sm font-bold flex items-center justify-center transition-all ${type === 'live' ? 'bg-white text-red-600 shadow-sm' : 'text-gray-500'}`}
           >
             <div className="w-2 h-2 bg-red-600 rounded-full mr-2 animate-pulse"></div> Go Live
           </button>
        </div>

        <div className="space-y-4">
           <div>
              <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Dish Title / Caption</label>
              <input 
                type="text" 
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. My Secret Jollof Recipe 🍛"
                className="w-full bg-gray-50 border border-gray-200 rounded-xl p-3 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
              />
           </div>

           {/* File Dropzone Simulation */}
           <div 
             className={`border-2 border-dashed rounded-xl p-8 flex flex-col items-center justify-center text-center transition-colors cursor-pointer ${fileSelected ? 'border-green-500 bg-green-50' : 'border-gray-300 hover:border-green-400 hover:bg-gray-50'}`}
             onClick={() => setFileSelected(true)}
           >
              {fileSelected ? (
                 <>
                   <div className="w-12 h-12 bg-green-100 text-green-600 rounded-full flex items-center justify-center mb-2">
                     <CheckCircle size={24} />
                   </div>
                   <p className="text-sm font-bold text-green-700">Video Selected</p>
                   <p className="text-xs text-green-600">movie_001.mp4 (24MB)</p>
                 </>
              ) : (
                 <>
                   <div className="w-12 h-12 bg-gray-100 text-gray-400 rounded-full flex items-center justify-center mb-2">
                     <Upload size={24} />
                   </div>
                   <p className="text-sm font-bold text-gray-600">Tap to select video</p>
                   <p className="text-xs text-gray-400">MP4, MOV up to 10 mins</p>
                 </>
              )}
           </div>

           <button 
             onClick={handleSubmit}
             disabled={!title || !fileSelected || isUploading}
             className="w-full bg-gray-900 text-white py-3.5 rounded-xl font-bold shadow-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center mt-4"
           >
             {isUploading ? (
               <>
                 <Loader size={18} className="animate-spin mr-2" />
                 {type === 'live' ? 'Starting Stream...' : 'Uploading...'}
               </>
             ) : (
               type === 'live' ? 'Start Live Session' : 'Post Video'
             )}
           </button>
        </div>
      </div>
    </div>
  );
};

export default UploadModal;