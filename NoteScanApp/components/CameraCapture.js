function CameraCapture({ onImageCapture }) {
  try {
    const [hasCamera, setHasCamera] = React.useState(true);
    
    const handleCameraCapture = (event) => {
      const file = event.target.files[0];
      if (file && file.type.startsWith('image/')) {
        onImageCapture(file);
      }
    };

    return (
      <div className="card p-6" data-name="camera-capture" data-file="components/CameraCapture.js">
        <div className="text-center">
          <div className="w-20 h-20 rounded-full bg-[var(--secondary-color)] flex items-center justify-center mx-auto mb-4">
            <div className="icon-camera text-3xl text-[var(--primary-color)]"></div>
          </div>
          
          <h3 className="text-lg font-semibold text-[var(--text-primary)] mb-2">
            Take a Photo
          </h3>
          <p className="text-sm text-[var(--text-secondary)] mb-6">
            Capture your handwritten notes with your camera for instant text conversion
          </p>

          <label className="btn-primary inline-block cursor-pointer">
            <div className="flex items-center justify-center space-x-2">
              <div className="icon-camera text-base"></div>
              <span>Open Camera</span>
            </div>
            <input
              type="file"
              accept="image/*"
              capture="environment"
              onChange={handleCameraCapture}
              className="hidden"
            />
          </label>

          <div className="mt-4 p-3 bg-blue-50 rounded-lg">
            <p className="text-xs text-blue-700">
              <strong>Tips:</strong> Ensure good lighting and hold the camera steady for best results
            </p>
          </div>
        </div>
      </div>
    );
  } catch (error) {
    console.error('CameraCapture component error:', error);
    return null;
  }
}