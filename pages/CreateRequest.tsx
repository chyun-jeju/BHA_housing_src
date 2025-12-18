import React, { useState } from 'react';
import { User } from '../types';
import { createRequest, mockUploadImage } from '../services/mockService';
import { ArrowLeft, Camera, X, Loader2 } from 'lucide-react';

interface CreateRequestProps {
  user: User;
  onBack: () => void;
  onRequestCreated: () => void;
}

const CreateRequest: React.FC<CreateRequestProps> = ({ user, onBack, onRequestCreated }) => {
  const [location, setLocation] = useState('');
  const [description, setDescription] = useState('');
  const [images, setImages] = useState<File[]>([]);
  const [previewUrls, setPreviewUrls] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isCompressing, setIsCompressing] = useState(false); // State for compression status

  const MAX_IMAGES = 2;

  // --- Image Compression Logic (Expert Optimization) ---
  const compressImage = (file: File): Promise<File> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = (event) => {
        const img = new Image();
        img.src = event.target?.result as string;
        img.onload = () => {
          const canvas = document.createElement('canvas');
          let width = img.width;
          let height = img.height;

          // 1. Resize Logic: Limit max width to 1280px (Sufficient for maintenance checks)
          const MAX_WIDTH = 1280;
          if (width > MAX_WIDTH) {
            height = Math.round(height * (MAX_WIDTH / width));
            width = MAX_WIDTH;
          }

          canvas.width = width;
          canvas.height = height;

          const ctx = canvas.getContext('2d');
          if (!ctx) {
            reject(new Error('Canvas context not available'));
            return;
          }

          ctx.drawImage(img, 0, 0, width, height);

          // 2. Compression Logic: Convert to JPEG with 0.7 quality
          canvas.toBlob(
            (blob) => {
              if (blob) {
                // Create a new File object with the compressed blob
                const compressedFile = new File([blob], file.name.replace(/\.[^/.]+$/, "") + ".jpg", {
                  type: 'image/jpeg',
                  lastModified: Date.now(),
                });
                resolve(compressedFile);
              } else {
                reject(new Error('Compression failed'));
              }
            },
            'image/jpeg',
            0.7 // Quality: 70%
          );
        };
        img.onerror = (err) => reject(err);
      };
      reader.onerror = (err) => reject(err);
    });
  };

  const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const newFiles = Array.from(e.target.files) as File[];
      
      const validImages = newFiles.filter(file => file.type.startsWith('image/'));
      
      if (validImages.length !== newFiles.length) {
        alert("동영상 파일은 업로드할 수 없습니다. 사진만 선택해주세요.");
      }

      if (images.length + validImages.length > MAX_IMAGES) {
        alert(`사진은 최대 ${MAX_IMAGES}장까지만 첨부할 수 있습니다.`);
        return;
      }

      // Start Compression
      setIsCompressing(true);
      try {
        const compressedFiles = await Promise.all(validImages.map(file => compressImage(file)));
        
        setImages(prev => [...prev, ...compressedFiles]);
        
        const newPreviews = compressedFiles.map(file => URL.createObjectURL(file));
        setPreviewUrls(prev => [...prev, ...newPreviews]);
      } catch (error) {
        console.error("Image compression error:", error);
        alert("이미지 처리 중 오류가 발생했습니다.");
      } finally {
        setIsCompressing(false);
      }
    }
  };

  const removeImage = (index: number) => {
    setImages(prev => prev.filter((_, i) => i !== index));
    setPreviewUrls(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!location || !description) return;

    setIsSubmitting(true);

    try {
      // 1. Upload Images (These are now compressed files)
      const uploadedUrls = await Promise.all(images.map(file => mockUploadImage(file)));

      // 2. Create Document
      await createRequest({
        requesterId: user.uid,
        requesterName: user.displayName,
        location,
        description,
        imageUrls: uploadedUrls,
      });

      alert('요청이 성공적으로 접수되었습니다.');
      onRequestCreated();
    } catch (error) {
      console.error(error);
      alert('접수 중 오류가 발생했습니다.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-6 bg-white min-h-screen sm:min-h-0 sm:rounded-xl sm:shadow-sm sm:my-6">
      <div className="flex items-center mb-6">
        <button onClick={onBack} className="p-2 -ml-2 text-gray-600 hover:bg-gray-100 rounded-full">
          <ArrowLeft className="w-6 h-6" />
        </button>
        <h2 className="text-xl font-bold ml-2">새로운 요청 작성</h2>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Location Input */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            위치 (동/호수/장소) <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            required
            placeholder="예: A동 302호 안방 욕실"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-[#005841] focus:border-[#005841] outline-none transition-all"
          />
        </div>

        {/* Description Input */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            요청 내용 <span className="text-red-500">*</span>
          </label>
          <textarea
            required
            rows={5}
            placeholder="어떤 문제가 있나요? 자세히 적어주시면 빠른 처리에 도움이 됩니다."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-[#005841] focus:border-[#005841] outline-none transition-all resize-none"
          />
        </div>

        {/* Image Upload */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            사진 첨부 ({images.length}/{MAX_IMAGES})
          </label>
          <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
             {images.length < MAX_IMAGES && (
              <label className={`aspect-square flex flex-col items-center justify-center border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:bg-gray-50 transition-colors ${isCompressing ? 'opacity-50 cursor-not-allowed' : ''}`}>
                {isCompressing ? (
                  <Loader2 className="w-6 h-6 text-[#005841] animate-spin" />
                ) : (
                  <Camera className="w-6 h-6 text-gray-400" />
                )}
                <span className="text-xs text-gray-400 mt-1">
                  {isCompressing ? '압축중' : '추가'}
                </span>
                <input 
                  type="file" 
                  multiple 
                  accept="image/*" 
                  onChange={handleImageChange} 
                  className="hidden"
                  disabled={isCompressing} 
                />
              </label>
            )}
            
            {previewUrls.map((url, idx) => (
              <div key={idx} className="relative aspect-square rounded-lg overflow-hidden border border-gray-200">
                <img src={url} alt="Preview" className="w-full h-full object-cover" />
                <button
                  type="button"
                  onClick={() => removeImage(idx)}
                  className="absolute top-1 right-1 bg-black/50 text-white rounded-full p-1 hover:bg-black/70"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>
          <p className="text-xs text-gray-400 mt-2">
            * 최대 {MAX_IMAGES}장, 자동 압축되어 전송됩니다.
          </p>
        </div>

        {/* Submit Button */}
        <div className="pt-4">
          <button
            type="submit"
            disabled={isSubmitting || isCompressing}
            className="w-full flex justify-center items-center py-3.5 px-4 border border-transparent rounded-lg shadow-sm text-base font-medium text-white bg-[#005841] hover:bg-[#004533] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#005841] disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="animate-spin -ml-1 mr-2 h-5 w-5" />
                접수 중...
              </>
            ) : isCompressing ? (
              '사진 처리 중...'
            ) : (
              '접수하기'
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default CreateRequest;