function ImageUpload({ onImageUpload }) {
  try {
    const [dragOver, setDragOver] = React.useState(false);

    const handleFileSelect = (event) => {
      const file = event.target.files[0];
      if (file && file.type.startsWith('image/')) {
        onImageUpload(file);
      }
    };

    const handleDrop = (event) => {
      event.preventDefault();
      setDragOver(false);
      
      const files = event.dataTransfer.files;
      if (files.length > 0 && files[0].type.startsWith('image/')) {
        onImageUpload(files[0]);
      }
    };

    const handleDragOver = (event) => {
      event.preventDefault();
      setDragOver(true);
    };

    const handleDragLeave = () => {
      setDragOver(false);
    };

    return (
      <div className="card p-6" data-name="image-upload" data-file="components/ImageUpload.js">
        <div className="text-center">
          <div className="w-20 h-20 rounded-full bg-[var(--secondary-color)] flex items-center justify-center mx-auto mb-4">
            <div className="icon-upload text-3xl text-[var(--primary-color)]"></div>
          </div>
          
          <h3 className="text-lg font-semibold text-[var(--text-primary)] mb-2">
            Upload Image
          </h3>
          <p className="text-sm text-[var(--text-secondary)] mb-6">
            Select an image file of your handwritten notes from your device
          </p>

          <div
            className={`border-2 border-dashed rounded-lg p-8 transition-all duration-200 ${
              dragOver 
                ? 'border-[var(--primary-color)] bg-blue-50' 
                : 'border-[var(--border-color)] hover:border-[var(--primary-color)]'
            }`}
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
          >
            <div className="space-y-4">
              <div className="icon-image text-4xl text-[var(--text-secondary)] mx-auto"></div>
              <div>
                <label className="btn-primary cursor-pointer">
                  Choose File
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileSelect}
                    className="hidden"
                  />
                </label>
                <p className="text-xs text-[var(--text-secondary)] mt-2">
                  or drag and drop an image here
                </p>
              </div>
            </div>
          </div>

          <div className="mt-4 p-3 bg-green-50 rounded-lg">
            <p className="text-xs text-green-700">
              <strong>Supported formats:</strong> JPG, PNG, WEBP, GIF
            </p>
          </div>
        </div>
      </div>
    );
  } catch (error) {
    console.error('ImageUpload component error:', error);
    return null;
  }
}