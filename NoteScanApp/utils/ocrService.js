// OCR Service using Tesseract.js with enhanced accuracy
async function extractTextFromImage(imageFile) {
  try {
    // Load Tesseract.js dynamically
    if (!window.Tesseract) {
      await loadTesseract();
    }

    // Preprocess image for better OCR accuracy
    const preprocessedImage = await preprocessImage(imageFile);
    
    // Enhanced Tesseract configuration for better handwriting recognition
    const { data: { text } } = await window.Tesseract.recognize(
      preprocessedImage,
      'eng',
      {
        logger: m => console.log(m),
        tessedit_pageseg_mode: window.Tesseract.PSM.AUTO,
        tessedit_ocr_engine_mode: window.Tesseract.OEM.LSTM_ONLY,
        preserve_interword_spaces: '1',
        user_defined_dpi: '300',
        tessedit_char_blacklist: '~`@#$%^&*+={}[]\\|<>',
        load_system_dawg: '0',
        load_freq_dawg: '0',
        load_punc_dawg: '0',
        load_number_dawg: '0',
        load_unambig_dawg: '0',
        load_bigram_dawg: '0',
        load_fixed_length_dawgs: '0'
      }
    );

    // Clean up
    URL.revokeObjectURL(preprocessedImage);

    // Post-process and clean the extracted text
    const cleanedText = postProcessText(text);
    return cleanedText || 'No text found in the image. Please try with a clearer image.';
    
  } catch (error) {
    console.error('OCR extraction failed:', error);
    throw new Error('Failed to extract text from image');
  }
}

// Advanced image preprocessing for better OCR accuracy
async function preprocessImage(imageFile) {
  return new Promise((resolve) => {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const img = new Image();
    
    img.onload = () => {
      // Set canvas size with higher resolution
      const scale = 2;
      canvas.width = img.width * scale;
      canvas.height = img.height * scale;
      
      // Enable image smoothing for better quality
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      
      // Draw image with scaling
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      
      // Get image data for processing
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const data = imageData.data;
      
      // Apply image enhancements
      enhanceContrast(data);
      sharpenImage(data, canvas.width, canvas.height);
      
      // Put processed data back
      ctx.putImageData(imageData, 0, 0);
      
      // Convert to blob and resolve
      canvas.toBlob((blob) => {
        resolve(URL.createObjectURL(blob));
      }, 'image/png', 1.0);
    };
    
    img.src = URL.createObjectURL(imageFile);
  });
}

// Enhance image contrast for better text visibility
function enhanceContrast(data) {
  // First pass: noise reduction
  const tempData = new Uint8ClampedArray(data);
  
  for (let i = 0; i < data.length; i += 4) {
    // Convert to grayscale with weighted average
    const gray = data[i] * 0.299 + data[i + 1] * 0.587 + data[i + 2] * 0.114;
    tempData[i] = tempData[i + 1] = tempData[i + 2] = gray;
  }
  
  // Second pass: adaptive threshold and contrast enhancement
  for (let i = 0; i < tempData.length; i += 4) {
    const gray = tempData[i];
    
    // Apply adaptive threshold based on local brightness
    let enhanced;
    if (gray < 50) {
      enhanced = 0; // Pure black for very dark pixels
    } else if (gray > 200) {
      enhanced = 255; // Pure white for very bright pixels
    } else {
      // Enhanced contrast for mid-range values
      enhanced = gray < 127 ? 0 : 255;
    }
    
    data[i] = enhanced;     // Red
    data[i + 1] = enhanced; // Green  
    data[i + 2] = enhanced; // Blue
  }
}

// Sharpen image to improve text edges
function sharpenImage(data, width, height) {
  const sharpenKernel = [
    0, -1, 0,
    -1, 5, -1,
    0, -1, 0
  ];
  
  const tempData = new Uint8ClampedArray(data);
  
  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const idx = (y * width + x) * 4;
      let sum = 0;
      
      for (let ky = -1; ky <= 1; ky++) {
        for (let kx = -1; kx <= 1; kx++) {
          const kidx = ((y + ky) * width + (x + kx)) * 4;
          sum += tempData[kidx] * sharpenKernel[(ky + 1) * 3 + (kx + 1)];
        }
      }
      
      const sharpened = Math.max(0, Math.min(255, sum));
      data[idx] = sharpened;
      data[idx + 1] = sharpened;
      data[idx + 2] = sharpened;
    }
  }
}

// Post-process extracted text for better readability
function postProcessText(text) {
  if (!text || !text.trim()) return '';
  
  let processed = text
    .trim()
    // Clean up extra whitespace first
    .replace(/\s+/g, ' ')
    // Fix line breaks
    .replace(/\n\s*\n/g, '\n');
  
  // Split into words and correct each one
  const words = processed.split(/(\s+)/);
  const correctedWords = words.map(word => {
    if (/^\s+$/.test(word)) return word; // Keep whitespace as is
    return correctWord(word.toLowerCase());
  });
  
  return correctedWords.join('');
}

// Intelligent word prediction with fuzzy matching
function correctWord(word) {
  // Remove punctuation for correction, but preserve it
  const punctuation = word.match(/[.,!?;:'"()-]+$/)?.[0] || '';
  const cleanWord = word.replace(/[.,!?;:'"()-]+$/, '').toLowerCase();
  
  if (cleanWord.length < 2) return word;
  
  // Find best match using fuzzy matching
  const bestMatch = findBestWordMatch(cleanWord);
  
  if (bestMatch) {
    // Preserve original case pattern
    const corrected = preserveCase(bestMatch, cleanWord);
    return corrected + punctuation;
  }
  
  return word;
}

// Find best matching word using similarity scoring
function findBestWordMatch(word) {
  const commonWords = getCommonEnglishWords();
  let bestMatch = null;
  let highestScore = 0;
  
  for (const candidate of commonWords) {
    const similarity = calculateWordSimilarity(word, candidate);
    
    // Require minimum similarity threshold
    if (similarity > 0.6 && similarity > highestScore) {
      highestScore = similarity;
      bestMatch = candidate;
    }
  }
  
  return bestMatch;
}

// Calculate similarity between two words using multiple algorithms
function calculateWordSimilarity(word1, word2) {
  // Quick length check - if too different, likely not a match
  const lengthRatio = Math.min(word1.length, word2.length) / Math.max(word1.length, word2.length);
  if (lengthRatio < 0.5) return 0;
  
  // Combine multiple similarity measures
  const levenshtein = 1 - (levenshteinDistance(word1, word2) / Math.max(word1.length, word2.length));
  const jaro = jaroSimilarity(word1, word2);
  const ngram = ngramSimilarity(word1, word2);
  
  // Weighted average of different similarity measures
  return (levenshtein * 0.4 + jaro * 0.4 + ngram * 0.2);
}

// Levenshtein distance calculation
function levenshteinDistance(str1, str2) {
  const matrix = Array(str2.length + 1).fill().map(() => Array(str1.length + 1).fill(0));
  
  for (let i = 0; i <= str1.length; i++) matrix[0][i] = i;
  for (let j = 0; j <= str2.length; j++) matrix[j][0] = j;
  
  for (let j = 1; j <= str2.length; j++) {
    for (let i = 1; i <= str1.length; i++) {
      const cost = str1[i - 1] === str2[j - 1] ? 0 : 1;
      matrix[j][i] = Math.min(
        matrix[j - 1][i] + 1,
        matrix[j][i - 1] + 1,
        matrix[j - 1][i - 1] + cost
      );
    }
  }
  
  return matrix[str2.length][str1.length];
}

// Jaro similarity calculation
function jaroSimilarity(s1, s2) {
  if (s1 === s2) return 1;
  
  const len1 = s1.length;
  const len2 = s2.length;
  const matchWindow = Math.floor(Math.max(len1, len2) / 2) - 1;
  
  const s1Matches = new Array(len1).fill(false);
  const s2Matches = new Array(len2).fill(false);
  
  let matches = 0;
  let transpositions = 0;
  
  // Identify matches
  for (let i = 0; i < len1; i++) {
    const start = Math.max(0, i - matchWindow);
    const end = Math.min(i + matchWindow + 1, len2);
    
    for (let j = start; j < end; j++) {
      if (s2Matches[j] || s1[i] !== s2[j]) continue;
      s1Matches[i] = s2Matches[j] = true;
      matches++;
      break;
    }
  }
  
  if (matches === 0) return 0;
  
  // Count transpositions
  let k = 0;
  for (let i = 0; i < len1; i++) {
    if (!s1Matches[i]) continue;
    while (!s2Matches[k]) k++;
    if (s1[i] !== s2[k]) transpositions++;
    k++;
  }
  
  return (matches / len1 + matches / len2 + (matches - transpositions / 2) / matches) / 3;
}

// N-gram similarity calculation
function ngramSimilarity(str1, str2, n = 2) {
  const ngrams1 = getNgrams(str1, n);
  const ngrams2 = getNgrams(str2, n);
  
  const union = new Set([...ngrams1, ...ngrams2]);
  const intersection = ngrams1.filter(gram => ngrams2.includes(gram));
  
  return intersection.length / union.size;
}

// Generate n-grams from string
function getNgrams(str, n) {
  const ngrams = [];
  for (let i = 0; i <= str.length - n; i++) {
    ngrams.push(str.substring(i, i + n));
  }
  return ngrams;
}

// Preserve original case pattern
function preserveCase(newWord, originalWord) {
  if (originalWord === originalWord.toLowerCase()) return newWord.toLowerCase();
  if (originalWord === originalWord.toUpperCase()) return newWord.toUpperCase();
  if (originalWord[0] === originalWord[0].toUpperCase()) {
    return newWord[0].toUpperCase() + newWord.slice(1).toLowerCase();
  }
  return newWord.toLowerCase();
}

// Common English words dictionary
function getCommonEnglishWords() {
  return [
    'the', 'and', 'for', 'are', 'but', 'not', 'you', 'all', 'can', 'had', 'her', 'was', 'one', 'our', 'out', 'day', 'get', 'has', 'him', 'his', 'how', 'man', 'new', 'now', 'old', 'see', 'two', 'way', 'who', 'boy', 'did', 'its', 'let', 'put', 'say', 'she', 'too', 'use',
    'that', 'with', 'have', 'this', 'will', 'your', 'from', 'they', 'know', 'want', 'been', 'good', 'much', 'some', 'time', 'very', 'when', 'come', 'here', 'just', 'like', 'long', 'make', 'many', 'over', 'such', 'take', 'than', 'them', 'well', 'were',
    'about', 'after', 'again', 'before', 'could', 'first', 'found', 'great', 'group', 'hand', 'help', 'house', 'into', 'large', 'last', 'left', 'life', 'little', 'look', 'made', 'might', 'move', 'must', 'name', 'never', 'next', 'night', 'number', 'part', 'place', 'public', 'right', 'said', 'same', 'seem', 'small', 'still', 'system', 'tell', 'think', 'three', 'through', 'turn', 'under', 'until', 'water', 'where', 'while', 'work', 'world', 'write', 'year', 'young',
    'each', 'back', 'call', 'came', 'down', 'find', 'give', 'hand', 'high', 'keep', 'kind', 'know', 'land', 'line', 'live', 'mean', 'men', 'most', 'move', 'near', 'need', 'open', 'own', 'page', 'picture', 'point', 'read', 'run', 'school', 'show', 'side', 'small', 'sound', 'start', 'study', 'their', 'today', 'together', 'try', 'turn', 'united', 'upon', 'walk', 'want', 'ways', 'week', 'white', 'without', 'words',
    'already', 'another', 'around', 'because', 'become', 'between', 'change', 'children', 'city', 'country', 'during', 'every', 'example', 'family', 'follow', 'government', 'however', 'important', 'include', 'interest', 'little', 'local', 'money', 'national', 'nothing', 'often', 'order', 'paper', 'people', 'person', 'problem', 'program', 'question', 'really', 'school', 'service', 'several', 'should', 'social', 'something', 'states', 'student', 'support', 'though', 'today', 'understand', 'usually', 'value', 'various', 'within', 'without',
    'always', 'american', 'among', 'area', 'available', 'best', 'both', 'business', 'case', 'class', 'company', 'consider', 'current', 'data', 'development', 'different', 'early', 'education', 'end', 'even', 'experience', 'fact', 'far', 'few', 'feel', 'field', 'form', 'fourth', 'general', 'getting', 'god', 'going', 'growth', 'head', 'health', 'history', 'home', 'human', 'information', 'instead', 'job', 'law', 'level', 'management', 'market', 'member', 'military', 'mind', 'minute', 'month', 'office', 'opportunity', 'particular', 'plan', 'policy', 'political', 'possible', 'president', 'process', 'provide', 'rather', 'reason', 'report', 'research', 'result', 'room', 'second', 'series', 'short', 'since', 'society', 'special', 'state', 'story', 'table', 'technology', 'term', 'themselves', 'times', 'training', 'true', 'view', 'war', 'water', 'whole', 'woman', 'young',
    'access', 'according', 'account', 'action', 'activity', 'address', 'although', 'analysis', 'animal', 'approach', 'attention', 'available', 'balance', 'behavior', 'building', 'campaign', 'capacity', 'capital', 'century', 'certain', 'certainly', 'character', 'choice', 'church', 'clear', 'close', 'commercial', 'common', 'community', 'complete', 'computer', 'concept', 'concern', 'condition', 'continue', 'control', 'cost', 'create', 'culture', 'decision', 'democratic', 'detail', 'determine', 'difficult', 'dinner', 'discussion', 'door', 'economy', 'effort', 'element', 'energy', 'environment', 'event', 'everyone', 'everything', 'evidence', 'exactly', 'federal', 'final', 'financial', 'fine', 'fire', 'foreign', 'forget', 'former', 'free', 'friend', 'full', 'function', 'future', 'game', 'generation', 'girl', 'goal', 'ground', 'happen', 'hard', 'heart', 'heavy', 'hour', 'however', 'idea', 'identify', 'image', 'impact', 'individual', 'industry', 'inside', 'institution', 'investment', 'issue', 'itself', 'kind', 'knowledge', 'language', 'later', 'learn', 'leave', 'legal', 'less', 'letter', 'light', 'list', 'machine', 'maintain', 'major', 'material', 'matter', 'maybe', 'media', 'medical', 'meeting', 'method', 'model', 'modern', 'moment', 'nature', 'necessary', 'network', 'nice', 'north', 'notice', 'obvious', 'organization', 'original', 'outside', 'peace', 'performance', 'perhaps', 'physical', 'piece', 'player', 'popular', 'position', 'power', 'practice', 'present', 'pressure', 'pretty', 'prevent', 'price', 'private', 'probably', 'production', 'project', 'property', 'protect', 'prove', 'purpose', 'quality', 'quickly', 'radio', 'range', 'rate', 'rather', 'reach', 'realize', 'receive', 'recent', 'record', 'reduce', 'reflect', 'region', 'relate', 'relationship', 'religious', 'remain', 'remove', 'require', 'response', 'responsibility', 'return', 'role', 'save', 'science', 'security', 'seek', 'send', 'senior', 'sense', 'significant', 'similar', 'simple', 'single', 'site', 'situation', 'size', 'skill', 'sort', 'source', 'south', 'space', 'speak', 'staff', 'stage', 'standard', 'step', 'stop', 'structure', 'stuff', 'style', 'subject', 'success', 'successful', 'suggest', 'summer', 'surface', 'tax', 'teach', 'team', 'television', 'thought', 'throw', 'total', 'town', 'trade', 'traditional', 'treatment', 'trial', 'type', 'unit', 'until', 'utah', 'various', 'video', 'vote', 'watch', 'western', 'whatever', 'whether', 'wide', 'wind', 'window', 'wish', 'wonder', 'worker', 'worry', 'yourself',
    'optical', 'character', 'recognition', 'handwriting', 'text', 'image', 'document', 'scan', 'convert', 'digital', 'notes', 'paper', 'writing', 'pen', 'pencil', 'book', 'page', 'word', 'sentence', 'paragraph', 'letter', 'number', 'symbol', 'camera', 'photo', 'picture', 'capture', 'upload', 'process', 'accuracy', 'quality', 'clear', 'readable', 'legible', 'messy', 'neat', 'cursive', 'print', 'script', 'font', 'size', 'color', 'black', 'white', 'gray', 'blue', 'red', 'green', 'machine', 'learning', 'artificial', 'intelligence', 'algorithm', 'software', 'application', 'technology', 'computer', 'device', 'mobile', 'phone', 'tablet', 'scanner', 'printer'
  ];
}

// Load Tesseract.js library dynamically
function loadTesseract() {
  return new Promise((resolve, reject) => {
    if (window.Tesseract) {
      resolve();
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js';
    script.onload = () => resolve();
    script.onerror = () => reject(new Error('Failed to load Tesseract.js'));
    document.head.appendChild(script);
  });
}

// Alternative mock OCR function for demo purposes
function mockOCRExtraction(imageFile) {
  return new Promise((resolve) => {
    // Simulate processing delay
    setTimeout(() => {
      const mockTexts = [
        "Meeting notes:\n- Review project timeline\n- Discuss budget allocation\n- Follow up with team leads\n- Schedule next meeting for Friday",
        "Shopping list:\n- Milk\n- Bread\n- Eggs\n- Apples\n- Chicken\n- Rice\n- Vegetables",
        "Important reminders:\n- Call dentist for appointment\n- Pick up dry cleaning\n- Submit expense report\n- Buy birthday gift for mom",
        "Study notes:\n- Review chapter 5\n- Complete practice problems\n- Prepare for exam next week\n- Form study group with classmates"
      ];
      
      const randomText = mockTexts[Math.floor(Math.random() * mockTexts.length)];
      resolve(randomText);
    }, 2000);
  });
}