function TextResult({ text }) {
  try {
    const [copied, setCopied] = React.useState(false);

    const copyToClipboard = async () => {
      try {
        await navigator.clipboard.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      } catch (error) {
        console.error('Failed to copy text:', error);
      }
    };

    const downloadText = () => {
      const element = document.createElement('a');
      const file = new Blob([text], { type: 'text/plain' });
      element.href = URL.createObjectURL(file);
      element.download = `extracted-text-${Date.now()}.txt`;
      document.body.appendChild(element);
      element.click();
      document.body.removeChild(element);
    };

    return (
      <div className="card p-6" data-name="text-result" data-file="components/TextResult.js">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-[var(--text-primary)]">
            Extracted Text
          </h3>
          <div className="flex items-center space-x-2">
            <div className="w-6 h-6 rounded-full bg-[var(--accent-color)] flex items-center justify-center">
              <div className="icon-check text-xs text-white"></div>
            </div>
            <span className="text-sm text-[var(--accent-color)] font-medium">Ready</span>
          </div>
        </div>

        <div className="bg-[var(--secondary-color)] rounded-lg p-4 mb-4 border border-[var(--border-color)]">
          <div className="text-sm text-[var(--text-primary)] leading-relaxed whitespace-pre-wrap">
            {text}
          </div>
        </div>

        <div className="flex space-x-3">
          <button
            onClick={copyToClipboard}
            className="btn-secondary flex-1"
          >
            <div className="flex items-center justify-center space-x-2">
              <div className={`text-base ${copied ? 'icon-check' : 'icon-copy'}`}></div>
              <span>{copied ? 'Copied!' : 'Copy'}</span>
            </div>
          </button>
          
          <button
            onClick={downloadText}
            className="btn-secondary flex-1"
          >
            <div className="flex items-center justify-center space-x-2">
              <div className="icon-download text-base"></div>
              <span>Download</span>
            </div>
          </button>
        </div>

        <div className="mt-4 p-3 bg-blue-50 rounded-lg">
          <p className="text-xs text-blue-700">
            <strong>Enhanced Processing:</strong> Advanced image preprocessing and OCR optimization applied for improved accuracy on messy handwriting
          </p>
        </div>
      </div>
    );
  } catch (error) {
    console.error('TextResult component error:', error);
    return null;
  }
}