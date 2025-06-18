
import { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Progress } from '@/components/ui/progress';
import { translationService } from '@/services/multi-api-service';
import { dbService } from '@/lib/indexeddb';
import { useToast } from '@/hooks/use-toast';
import { 
  RotateCcw, 
  Copy, 
  Volume2, 
  ArrowLeftRight, 
  Save,
  Keyboard
} from 'lucide-react';
import JapaneseKeyboard from './JapaneseKeyboard';

const TranslatorForm = () => {
  const [inputText, setInputText] = useState('');
  const [outputText, setOutputText] = useState('');
  const [fromLanguage, setFromLanguage] = useState('Indonesian');
  const [toLanguage, setToLanguage] = useState('Japanese');
  const [isTranslating, setIsTranslating] = useState(false);
  const [progress, setProgress] = useState(0);
  const [apiUsed, setApiUsed] = useState('');
  const [showKeyboard, setShowKeyboard] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const { toast } = useToast();

  const languages = ['Indonesian', 'Japanese'];

  const handleTranslate = async () => {
    if (!inputText.trim()) {
      toast({
        title: "Error",
        description: "Silakan masukkan teks yang ingin diterjemahkan",
        variant: "destructive"
      });
      return;
    }

    setIsTranslating(true);
    setProgress(0);
    setOutputText('');

    try {
      // Progress simulation
      const progressInterval = setInterval(() => {
        setProgress(prev => Math.min(prev + 10, 90));
      }, 100);

      const result = await translationService.translate(inputText, fromLanguage, toLanguage);
      
      clearInterval(progressInterval);
      setProgress(100);
      
      setOutputText(result.translatedText);
      setApiUsed(result.apiUsed);

      // Save to history
      await dbService.addTranslation({
        originalText: inputText,
        translatedText: result.translatedText,
        fromLanguage,
        toLanguage,
        apiUsed: result.apiUsed
      });

      toast({
        title: "Berhasil",
        description: `Diterjemahkan menggunakan ${result.apiUsed}`,
      });

    } catch (error) {
      console.error('Translation error:', error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Terjadi kesalahan saat menerjemahkan",
        variant: "destructive"
      });
    } finally {
      setIsTranslating(false);
      setTimeout(() => setProgress(0), 1000);
    }
  };

  const handleSwapLanguages = () => {
    setFromLanguage(toLanguage);
    setToLanguage(fromLanguage);
    setInputText(outputText);
    setOutputText(inputText);
  };

  const handleReset = () => {
    setInputText('');
    setOutputText('');
    setApiUsed('');
  };

  const handleCopy = async () => {
    if (outputText) {
      await navigator.clipboard.writeText(outputText);
      toast({
        title: "Berhasil",
        description: "Teks berhasil disalin ke clipboard",
      });
    }
  };

  const handleSpeak = () => {
    if (outputText && 'speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(outputText);
      utterance.lang = toLanguage === 'Japanese' ? 'ja-JP' : 'id-ID';
      speechSynthesis.speak(utterance);
    } else {
      toast({
        title: "Error",
        description: "Text-to-speech tidak didukung di browser ini",
        variant: "destructive"
      });
    }
  };

  const handleKeyboardInput = (text: string) => {
    const textarea = textareaRef.current;
    if (textarea) {
      const start = textarea.selectionStart;
      const end = textarea.selectionEnd;
      const newText = inputText.substring(0, start) + text + inputText.substring(end);
      setInputText(newText);
      
      // Set cursor position after inserted text
      setTimeout(() => {
        textarea.focus();
        textarea.setSelectionRange(start + text.length, start + text.length);
      }, 0);
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>Translator GeneSYNC</span>
            <div className="flex items-center space-x-2">
              {apiUsed && (
                <span className="text-sm text-gray-500">
                  API: {apiUsed}
                </span>
              )}
            </div>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Language Selection */}
          <div className="flex items-center space-x-4">
            <Select value={fromLanguage} onValueChange={setFromLanguage}>
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {languages.map(lang => (
                  <SelectItem key={lang} value={lang}>{lang}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            
            <Button variant="outline" size="sm" onClick={handleSwapLanguages}>
              <ArrowLeftRight size={16} />
            </Button>
            
            <Select value={toLanguage} onValueChange={setToLanguage}>
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {languages.map(lang => (
                  <SelectItem key={lang} value={lang}>{lang}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Input Section */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium">Teks Asli</label>
              {fromLanguage === 'Japanese' && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowKeyboard(!showKeyboard)}
                >
                  <Keyboard size={16} className="mr-1" />
                  Keyboard Jepang
                </Button>
              )}
            </div>
            <Textarea
              ref={textareaRef}
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder={`Masukkan teks dalam bahasa ${fromLanguage}...`}
              className="min-h-[120px]"
              disabled={isTranslating}
            />
            
            {/* Japanese Keyboard */}
            {showKeyboard && fromLanguage === 'Japanese' && (
              <JapaneseKeyboard onInput={handleKeyboardInput} />
            )}
          </div>

          {/* Progress Bar */}
          {isTranslating && (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span>Menerjemahkan...</span>
                <span>{progress}%</span>
              </div>
              <Progress value={progress} className="h-2" />
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex items-center justify-between">
            <div className="flex space-x-2">
              <Button onClick={handleTranslate} disabled={isTranslating}>
                {isTranslating ? 'Menerjemahkan...' : 'Terjemahkan'}
              </Button>
              <Button variant="outline" onClick={handleReset}>
                <RotateCcw size={16} className="mr-1" />
                Reset
              </Button>
            </div>
          </div>

          {/* Output Section */}
          <div className="space-y-2">
            <label className="text-sm font-medium">Hasil Terjemahan</label>
            <div className="relative">
              <Textarea
                value={outputText}
                readOnly
                placeholder={`Hasil terjemahan dalam bahasa ${toLanguage} akan muncul di sini...`}
                className="min-h-[120px] pr-20"
              />
              {outputText && (
                <div className="absolute top-2 right-2 flex space-x-1">
                  <Button size="sm" variant="ghost" onClick={handleSpeak}>
                    <Volume2 size={16} />
                  </Button>
                  <Button size="sm" variant="ghost" onClick={handleCopy}>
                    <Copy size={16} />
                  </Button>
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default TranslatorForm;
