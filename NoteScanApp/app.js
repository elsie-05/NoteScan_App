class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('ErrorBoundary caught an error:', error, errorInfo.componentStack);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-gray-900 mb-4">Something went wrong</h1>
            <p className="text-gray-600 mb-4">We're sorry, but something unexpected happened.</p>
            <button
              onClick={() => window.location.reload()}
              className="btn btn-black"
            >
              Reload Page
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

function App() {
  try {
    const [activeTab, setActiveTab] = React.useState('camera');
    const [extractedText, setExtractedText] = React.useState('');
    const [isProcessing, setIsProcessing] = React.useState(false);

    const handleImageProcess = async (imageFile) => {
      setIsProcessing(true);
      try {
        const text = await extractTextFromImage(imageFile);
        setExtractedText(text);
      } catch (error) {
        console.error('OCR processing error:', error);
        setExtractedText('Sorry, we could not extract text from this image. Please try with a clearer image.');
      } finally {
        setIsProcessing(false);
      }
    };

    return (
      <div className="min-h-screen bg-[var(--secondary-color)]" data-name="app" data-file="app.js">
        {/* Header */}
        <header className="bg-white shadow-sm border-b border-[var(--border-color)]">
          <div className="max-w-md mx-auto px-4 py-4">
            <div className="flex items-center justify-center space-x-2">
              <div className="w-8 h-8 rounded-lg bg-[var(--primary-color)] flex items-center justify-center">
                <div className="icon-scan-text text-lg text-white"></div>
              </div>
              <h1 className="text-xl font-bold text-[var(--text-primary)]">NoteScan</h1>
            </div>
            <p className="text-center text-sm text-[var(--text-secondary)] mt-1">
              Convert handwritten notes to digital text
            </p>
          </div>
        </header>

        <main className="max-w-md mx-auto px-4 py-6">
          {/* Tab Navigation */}
          <div className="card p-1 mb-6">
            <div className="flex rounded-lg overflow-hidden">
              <button
                onClick={() => setActiveTab('camera')}
                className={`flex-1 py-3 px-4 text-sm font-medium transition-all duration-200 ${
                  activeTab === 'camera'
                    ? 'bg-[var(--primary-color)] text-white'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                <div className="flex items-center justify-center space-x-2">
                  <div className="icon-camera text-base"></div>
                  <span>Camera</span>
                </div>
              </button>
              <button
                onClick={() => setActiveTab('upload')}
                className={`flex-1 py-3 px-4 text-sm font-medium transition-all duration-200 ${
                  activeTab === 'upload'
                    ? 'bg-[var(--primary-color)] text-white'
                    : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                <div className="flex items-center justify-center space-x-2">
                  <div className="icon-upload text-base"></div>
                  <span>Upload</span>
                </div>
              </button>
            </div>
          </div>

          {/* Content */}
          <div className="space-y-6">
            {activeTab === 'camera' && (
              <CameraCapture onImageCapture={handleImageProcess} />
            )}
            
            {activeTab === 'upload' && (
              <ImageUpload onImageUpload={handleImageProcess} />
            )}

            {isProcessing && <LoadingSpinner />}

            {extractedText && !isProcessing && (
              <TextResult text={extractedText} />
            )}
          </div>
        </main>

        {/* Footer */}
        <footer className="max-w-md mx-auto px-4 py-6 text-center">
          <p className="text-xs text-[var(--text-secondary)]">
            © 2025 NoteScan. Powered by OCR technology.
          </p>
        </footer>
      </div>
    );
  } catch (error) {
    console.error('App component error:', error);
    return null;
  }
}

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <ErrorBoundary>
    <App />
  </ErrorBoundary>
);