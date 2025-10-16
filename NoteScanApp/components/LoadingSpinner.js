function LoadingSpinner() {
  try {
    return (
      <div className="card p-8" data-name="loading-spinner" data-file="components/LoadingSpinner.js">
        <div className="text-center">
          <div className="animate-spin w-12 h-12 rounded-full border-4 border-[var(--border-color)] border-t-[var(--primary-color)] mx-auto mb-4"></div>
          
          <h3 className="text-lg font-semibold text-[var(--text-primary)] mb-2">
            Processing Image
          </h3>
          <p className="text-sm text-[var(--text-secondary)]">
            Converting your handwritten notes to digital text...
          </p>

          <div className="mt-6 space-y-2">
            <div className="flex items-center justify-center space-x-2 text-xs text-[var(--text-secondary)]">
              <div className="w-2 h-2 rounded-full bg-[var(--accent-color)] animate-pulse"></div>
              <span>Enhancing image quality</span>
            </div>
            <div className="flex items-center justify-center space-x-2 text-xs text-[var(--text-secondary)]">
              <div className="w-2 h-2 rounded-full bg-[var(--accent-color)] animate-pulse" style={{ animationDelay: '0.5s' }}></div>
              <span>Preprocessing for accuracy</span>
            </div>
            <div className="flex items-center justify-center space-x-2 text-xs text-[var(--text-secondary)]">
              <div className="w-2 h-2 rounded-full bg-[var(--accent-color)] animate-pulse" style={{ animationDelay: '1s' }}></div>
              <span>Advanced OCR processing</span>
            </div>
            <div className="flex items-center justify-center space-x-2 text-xs text-[var(--text-secondary)]">
              <div className="w-2 h-2 rounded-full bg-[var(--accent-color)] animate-pulse" style={{ animationDelay: '1.5s' }}></div>
              <span>Optimizing text output</span>
            </div>
          </div>
        </div>
      </div>
    );
  } catch (error) {
    console.error('LoadingSpinner component error:', error);
    return null;
  }
}