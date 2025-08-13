import MemeGallery from '@/components/MemeGallery';
import WalletConnection from '@/components/WalletConnection';

export default function GalleryPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white shadow-sm border-b">
        <div className="container mx-auto px-4 py-3 flex justify-between items-center">
          <h1 className="text-xl font-semibold">Meme Gallery</h1>
          <WalletConnection />
        </div>
      </div>
      
      <MemeGallery />
    </div>
  );
}