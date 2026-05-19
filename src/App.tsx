import React, { useState, useEffect, useRef } from "react";
import {
  Mic,
  MicOff,
  Volume2,
  Play,
  Pause,
  Download,
  Trash2,
  Info,
  Globe,
  ListMusic,
  User,
  Sparkles,
  FileAudio,
  RotateCcw,
  CheckCircle,
  Sliders,
  AlertTriangle,
  Square,
  Search,
  BookOpen,
  HelpCircle,
  Volume,
  ChevronRight,
  Check
} from "lucide-react";
import { VoiceProfile, SoundRecording } from "./types";
import {
  saveRecording,
  getAllRecordings,
  deleteRecording,
  updateRecordingDetails,
  StoredRecording
} from "./lib/db";

// Voice presets specifically modeled on authentic South Asian regions
const VOICE_PROFILES: VoiceProfile[] = [
  {
    id: "aarav",
    name: "Aarav",
    gender: "Male",
    language: "Hindi",
    description: "Deep, crisp, professional news narrative quality.",
    prebuiltVoice: "Fenrir",
    avatarColor: "bg-orange-100 text-orange-700 border-orange-200"
  },
  {
    id: "sunita",
    name: "Sunita",
    gender: "Female",
    language: "Nepali",
    description: "Bright, friendly, conversational and warm tone.",
    prebuiltVoice: "Kore",
    avatarColor: "bg-purple-100 text-purple-700 border-purple-200"
  },
  {
    id: "bipul",
    name: "Bipul",
    gender: "Male",
    language: "Nepali",
    description: "Trustworthy, reassuring, highly natural pace.",
    prebuiltVoice: "Puck",
    avatarColor: "bg-green-100 text-green-700 border-green-200"
  },
  {
    id: "ishani",
    name: "Ishani",
    gender: "Female",
    language: "Hindi",
    description: "Sophisticated, expressive, ideal for documentaries.",
    prebuiltVoice: "Zephyr",
    avatarColor: "bg-teal-100 text-teal-700 border-teal-200"
  },
  {
    id: "priya",
    name: "Priya",
    gender: "Female",
    language: "English (Indian)",
    description: "Clear modern corporate style, neutral Indian accent.",
    prebuiltVoice: "Kore",
    avatarColor: "bg-rose-100 text-rose-700 border-rose-200"
  },
  {
    id: "rohan",
    name: "Rohan",
    gender: "Male",
    language: "English (Indian)",
    description: "Polished and precise, tailored for online education.",
    prebuiltVoice: "Charon",
    avatarColor: "bg-blue-100 text-blue-700 border-blue-200"
  },
  {
    id: "srikant",
    name: "Srikant",
    gender: "Male",
    language: "Tamil",
    description: "Sincere, descriptive tone with rich Southern inflection.",
    prebuiltVoice: "Fenrir",
    avatarColor: "bg-amber-100 text-amber-700 border-amber-200"
  },
  {
    id: "debasree",
    name: "Debasree",
    gender: "Female",
    language: "Bengali",
    description: "Melodic, articulate, premium storytelling rhythm.",
    prebuiltVoice: "Zephyr",
    avatarColor: "bg-emerald-100 text-emerald-700 border-emerald-200"
  }
];

// Aesthetic presets for script content in regional scripts
const SAMPLE_SCRIPTS: { [key: string]: { label: string; text: string }[] } = {
  All: [
    {
      label: "General Introduction",
      text: "Welcome to LinguistAI Pro. Today we are demonstrating state of the art regional synthesis for South Asian dialects, helping creators make natural-sounding human audio."
    }
  ],
  Hindi: [
    {
      label: "समाचार प्रसंग (News Broadcaster)",
      text: "नमस्कार, मुख्य समाचारों के साथ मैं आरव। भारतीय अंतरिक्ष अनुसंधान संगठन ने आज अपने नए पर्यावरण उपग्रह को सफलता पूर्वक प्रक्षेपित किया है।"
    },
    {
      label: "सामान्य वार्तालाप (Conversational)",
      text: "सुनिए, क्या आप सच में अपनी आवाज़ को खुद रिकॉर्ड करके उसे एआई कोच से विश्लेषित करवाना चाहते हैं? यह तरीका सीखने के लिए सबसे बढ़िया है।"
    }
  ],
  Nepali: [
    {
      label: "न्यानो स्वागत (Warm Narrative)",
      text: "नमस्कार, तपाईलाई स्वागत छ। हाम्रो पहाडी हावापानी जस्तै मिठो र न्यानो आवाजहरू अब तपाईको कथा वाचनको लागि तयार छन्।"
    },
    {
      label: "व्यवसायिक सूचना (Corporate Informative)",
      text: "यस नयाँ प्रविधिको सहयोगले नेपाली भाषामा उच्च गुणस्तरीय अडियो फाइलहरू सजिलै उत्पादन गर्न सकिन्छ।"
    }
  ],
  "English (Indian)": [
    {
      label: "Educational Coach",
      text: "Hello everyone, and design-minded folks! Let's carefully dynamic the audio output speed. Adjusting the vocal range can produce highly natural human-like speech patterns."
    }
  ],
  Tamil: [
    {
      label: "வணக்கம் அறிமுகம் (Formal Welcome)",
      text: "வணக்கம், மொழியியல் செயற்கை நுண்ணறிவு உலகிற்கு உங்களை வரவேற்கிறோம். எங்களின் குரல்கள் மிகவும் நேர்த்தியாகவும் தெளிவாகவும் ஒலிக்கும்."
    }
  ],
  Bengali: [
    {
      label: "মিষ্টি আমন্ত্রণ (Melodic Welcome)",
      text: "নমস্কার, আপনারা কেমন আছেন? আমাদের সুন্দর বাংলা কৃত্রিম কণ্ঠস্বরগুলি অত্যন্ত সুন্দরভাবে যে কোনো গল্প শোনাতে পারে।"
    }
  ]
};

const TONE_OPTIONS = [
  { id: "broadcast", name: "Professional News Broadcast", desc: "Steady tempo, high articulacy, authoritative style" },
  { id: "conversational", name: "Warm Casual Conversational", desc: "Slight breath pauses, relaxed everyday natural speech" },
  { id: "marketing", name: "Energetic Commercial / Marketing", desc: "Upbeat inflection, persuasive emphasis, high excitement" },
  { id: "meditation", name: "Calm Serene Meditation", desc: "Slow, tranquil breathing guidance tone" },
  { id: "storyteller", name: "Immersive Dramatic Storytelling", desc: "Rich voice modulation, emotional depth" }
];

export default function App() {
  // Navigation Tabs
  const [activeTab, setActiveTab] = useState<"studio" | "voices" | "coach" | "history">("studio");

  // State for TTS Editor
  const [text, setText] = useState<string>("नमस्कार, तपाईलाई कस्तो छ? हाम्रो नेपाली आवाजहरू अत्यन्तै प्राकृतिक र सफा सुनिन्छन्।");
  const [selectedLanguage, setSelectedLanguage] = useState<'English (Indian)' | 'Hindi' | 'Nepali' | 'Bengali' | 'Tamil'>("Nepali");
  const [selectedVoice, setSelectedVoice] = useState<VoiceProfile>(VOICE_PROFILES[1]); // Sunita as default
  const [selectedTone, setSelectedTone] = useState<string>("conversational");
  const [pacingRate, setPacingRate] = useState<number>(1.0); // 1.0 default speech speed configuration
  
  // Audio state
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [generatorStep, setGeneratorStep] = useState<string>("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Playback Track state
  const [currentPlayTrack, setCurrentPlayTrack] = useState<StoredRecording | null>(null);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [duration, setDuration] = useState<number>(0);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [playbackRate, setPlaybackRate] = useState<number>(1.0);

  // Microphone recording state
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [recordDuration, setRecordDuration] = useState<number>(0);
  const [recordBlob, setRecordBlob] = useState<Blob | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [analysisResult, setAnalysisResult] = useState<{
    transcription?: string;
    language?: string;
    accent?: string;
    pace?: string;
    coaching?: string;
  } | null>(null);

  // History system
  const [savedRecordings, setSavedRecordings] = useState<StoredRecording[]>([]);
  const [searchQuery, setSearchQuery] = useState<string>("");

  // Refs for tracking audio node elements
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const recordCounterRef = useRef<number | null>(null);

  // Dynamic sound visualizer properties using Web Audio API on recording
  const [audioLevels, setAudioLevels] = useState<number[]>([15, 30, 10, 45, 20, 5, 25, 40, 15, 30, 10, 5]);
  const levelIntervalRef = useRef<number | null>(null);

  // Sync state for language choice
  useEffect(() => {
    // Pick the first voice belonging to that language option
    const matched = VOICE_PROFILES.find((v) => v.language === selectedLanguage);
    if (matched) {
      setSelectedVoice(matched);
    }
  }, [selectedLanguage]);

  // Handle active playback timing updates
  useEffect(() => {
    if (!audioRef.current) return;
    
    const audio = audioRef.current;
    
    const updateTime = () => setCurrentTime(audio.currentTime);
    const updateDuration = () => setDuration(audio.duration || 0);
    const handleEnded = () => {
      setIsPlaying(false);
      setCurrentTime(0);
    };

    audio.addEventListener("timeupdate", updateTime);
    audio.addEventListener("durationchange", updateDuration);
    audio.addEventListener("ended", handleEnded);

    return () => {
      audio.removeEventListener("timeupdate", updateTime);
      audio.removeEventListener("durationchange", updateDuration);
      audio.removeEventListener("ended", handleEnded);
    };
  }, [audioUrl]);

  // Adjust playback speed
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.playbackRate = playbackRate;
    }
  }, [playbackRate, audioUrl]);

  // Refresh recording list on mount
  useEffect(() => {
    loadAllSavedRecordings();
  }, []);

  const loadAllSavedRecordings = async () => {
    try {
      const records = await getAllRecordings();
      setSavedRecordings(records);
    } catch (e) {
      console.error("Failed to load IndexedDB recordings error:", e);
    }
  };

  // Sound generator trigger (Text-to-Speech call)
  const generateTextToSpeech = async () => {
    if (!text.trim()) {
      setErrorMsg("Please write some script text to turn into speech.");
      return;
    }
    
    setErrorMsg(null);
    setIsGenerating(true);
    setGeneratorStep("Initializing Voice synthesis engine...");

    try {
      const activeToneObject = TONE_OPTIONS.find(t => t.id === selectedTone);
      
      setTimeout(() => setGeneratorStep("Aligning phonetic structures for " + selectedLanguage + "..."), 600);
      setTimeout(() => setGeneratorStep("Applying premium " + (activeToneObject?.name || "natural") + " voice profile..."), 1300);
      
      const payload = {
        text,
        voiceName: selectedVoice.name,
        language: selectedLanguage,
        accent: selectedVoice.language === "English (Indian)" ? "Indian English" : selectedVoice.language,
        tone: activeToneObject?.name + ": " + activeToneObject?.desc + ". Natural conversational delivery rate: " + pacingRate + "x value.",
        basePrebuiltVoice: selectedVoice.prebuiltVoice
      };

      const response = await fetch("/api/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || "Speech generator returned a non-200 connection status.");
      }

      setGeneratorStep("De-serializing digital audio wave bytes...");
      const audioBlob = await response.blob();
      
      // Save item instantly inside our fully persistent IndexedDB
      const fileId = "tts_" + Date.now();
      const newRecord: StoredRecording = {
        id: fileId,
        title: `TTS - ${selectedVoice.name} (${selectedLanguage})`,
        source: "ai_tts",
        duration: 0, // Will resolve when media metadata loads
        timestamp: Date.now(),
        voiceName: selectedVoice.name,
        text: text,
        language: selectedLanguage,
        accent: `${selectedLanguage} - Custom Tone`,
        pace: `${pacingRate}x rate`,
        coaching: "Created using LinguistAI high-fidelity custom regional synthesizer. Perfect pitch and dialect.",
        audioBlob: audioBlob
      };

      await saveRecording(newRecord);
      await loadAllSavedRecordings();
      
      // Select this track as current playback target
      handlePlayTrack(newRecord);
      setGeneratorStep("Ready to play!");
    } catch (e: any) {
      console.error(e);
      setErrorMsg(e.message || "Something went wrong while communicating with the server.");
    } finally {
      setIsGenerating(false);
    }
  };

  // Microphone recording controls
  const startRecordingTrack = async () => {
    setErrorMsg(null);
    setRecordBlob(null);
    setAnalysisResult(null);
    audioChunksRef.current = [];

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setErrorMsg("Microphone api not supported on this device/browser structure. Try opening this app in a separate browser window.");
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      
      const options = { mimeType: "audio/webm" };
      let recorder: MediaRecorder;
      try {
        recorder = new MediaRecorder(stream, options);
      } catch (err) {
        // Fallback for browsers having different support formats
        recorder = new MediaRecorder(stream);
      }

      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      recorder.onstop = async () => {
        const mergedBlob = new Blob(audioChunksRef.current, { type: "audio/webm" });
        setRecordBlob(mergedBlob);
        
        // Stop all track streams so standard system indicator light vanishes
        stream.getTracks().forEach((track) => track.stop());

        // Save recording file inside local system
        const recId = "rec_" + Date.now();
        const customTitle = `Recording #${savedRecordings.filter(s => s.source === 'mic_recording').length + 1}`;
        
        const saveItem: StoredRecording = {
          id: recId,
          title: customTitle,
          source: "mic_recording",
          duration: recordDuration || 3,
          timestamp: Date.now(),
          text: "[Mic Live Speech Input]",
          audioBlob: mergedBlob
        };

        await saveRecording(saveItem);
        await loadAllSavedRecordings();
        handlePlayTrack(saveItem);
      };

      recorder.start(250); // Get fragments of data every 250ms
      setIsRecording(true);
      setRecordDuration(0);

      // Start duration counter ticker
      recordCounterRef.current = setInterval(() => {
        setRecordDuration((prev) => prev + 1);
      }, 1000) as unknown as number;

      // Start waveform levels visual animation mock loop
      levelIntervalRef.current = setInterval(() => {
        setAudioLevels(() => Array.from({ length: 12 }, () => Math.floor(Math.random() * 50) + 12));
      }, 120) as unknown as number;

    } catch (err: any) {
      console.error(err);
      setErrorMsg("Could not engage microphonic microphone: " + (err.message || "Microphone block or permission denied."));
    }
  };

  const stopRecordingTrack = () => {
    const recorder = mediaRecorderRef.current;
    if (recorder && isRecording) {
      recorder.stop();
    }
    setIsRecording(false);
    
    if (recordCounterRef.current) {
      clearInterval(recordCounterRef.current);
      recordCounterRef.current = null;
    }
    if (levelIntervalRef.current) {
      clearInterval(levelIntervalRef.current);
      levelIntervalRef.current = null;
    }
    // Stabilize high-contrast indicator level
    setAudioLevels([10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10]);
  };

  // Convert blob to base64 utility format
  const convertBlobToBase64 = (blob: Blob): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = reject;
      reader.onloadend = () => {
        const resultString = reader.result as string;
        // Strip dataUrl prefix to pass pure Base64 bytes
        const base64Content = resultString.split(",")[1];
        resolve(base64Content);
      };
      reader.readAsDataURL(blob);
    });
  };

  // Run dynamic voice analysis on Recorded files
  const analyzeVoiceRecording = async (recordToAnalyze: StoredRecording) => {
    setIsAnalyzing(true);
    setErrorMsg(null);

    try {
      const base64Data = await convertBlobToBase64(recordToAnalyze.audioBlob);
      
      const response = await fetch("/api/transcribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          audioBase64: base64Data,
          mimeType: recordToAnalyze.audioBlob.type || "audio/webm"
        })
      });

      if (!response.ok) {
        throw new Error("Voice Coach API error. Please check your system configuration.");
      }

      const result = await response.json();
      
      // Update IndexedDB record details instantly
      const updatedDetails = {
        transcription: result.transcription || "[Unknown or silent speech]",
        language: result.language || "Indetermined dialect",
        accent: result.accent || "Standard accent profile",
        pace: result.pace || "Natural pacing",
        coaching: result.coaching || "Good vocal projection. Try slightly matching rhythmic spacing to standard native formats."
      };

      await updateRecordingDetails(recordToAnalyze.id, updatedDetails);
      await loadAllSavedRecordings();

      const savedMerged = { ...recordToAnalyze, ...updatedDetails };
      setCurrentPlayTrack(savedMerged);
      setAnalysisResult(updatedDetails);
      
      // Prompt user to view analysis
      setActiveTab("coach");

    } catch (e: any) {
      console.error(e);
      setErrorMsg("Failed to analyze recording: " + (e.message || "Connection timed out."));
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Playback control
  const handlePlayTrack = (track: StoredRecording) => {
    // Clear old URL if previously registered
    if (audioUrl) {
      URL.revokeObjectURL(audioUrl);
    }

    const objectUrl = URL.createObjectURL(track.audioBlob);
    setAudioUrl(objectUrl);
    setCurrentPlayTrack(track);
    setIsPlaying(true);
    setCurrentTime(0);

    // Load transcription details directly into the view if already processed
    if (track.transcription) {
      setAnalysisResult({
        transcription: track.transcription,
        language: track.language,
        accent: track.accent,
        pace: track.pace,
        coaching: track.coaching
      });
    } else {
      setAnalysisResult(null);
    }

    // Play after state registers DOM update
    setTimeout(() => {
      if (audioRef.current) {
        audioRef.current.load();
        audioRef.current.play().catch((err) => {
          console.warn("Autoplay block averted:", err);
          setIsPlaying(false);
        });
      }
    }, 50);
  };

  const handleTogglePlay = () => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current.play().catch(() => {});
      setIsPlaying(true);
    }
  };

  const handleSeekChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value);
    if (audioRef.current) {
      audioRef.current.currentTime = val;
      setCurrentTime(val);
    }
  };

  const deleteSavedTrack = async (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    
    if (currentPlayTrack?.id === id) {
      setIsPlaying(false);
      setCurrentPlayTrack(null);
      setAudioUrl(null);
    }

    try {
      await deleteRecording(id);
      await loadAllSavedRecordings();
    } catch (err) {
      console.error("Delete call failed:", err);
    }
  };

  const downloadTrackFile = (track: StoredRecording, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    const downloadUrl = URL.createObjectURL(track.audioBlob);
    const link = document.createElement("a");
    link.href = downloadUrl;
    
    // Choose file suffix depending on generation/recording type
    const suffix = track.source === "ai_tts" ? "wav" : "webm";
    link.download = `${track.title.replace(/\s+/g, '_')}_${Date.now()}.${suffix}`;
    
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(downloadUrl);
  };

  const applyScriptTextPreset = (scriptText: string) => {
    setText(scriptText);
  };

  const filteredHistory = savedRecordings.filter((rec) => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return (
      rec.title.toLowerCase().includes(q) ||
      (rec.text && rec.text.toLowerCase().includes(q)) ||
      (rec.transcription && rec.transcription.toLowerCase().includes(q)) ||
      (rec.voiceName && rec.voiceName.toLowerCase().includes(q))
    );
  });

  // Calculate audio track timings safely
  const formatTrackDuration = (sec: number) => {
    if (isNaN(sec) || !isFinite(sec)) return "0:00";
    const minutes = Math.floor(sec / 60);
    const seconds = Math.floor(sec % 60);
    return `${minutes}:${seconds < 10 ? "0" : ""}${seconds}`;
  };

  return (
    <div className="w-full min-h-screen bg-[#f8fafc] text-slate-900 font-sans flex flex-col antialiased">
      {/* Hidden sound player */}
      {audioUrl && (
        <audio
          ref={audioRef}
          src={audioUrl}
          preload="auto"
        />
      )}

      {/* Header Bar following LinguistAI theme */}
      <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-6 shrink-0 z-10 sticky top-0 shadow-sm" id="main_header">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-blue-600 rounded-lg flex items-center justify-center text-white shadow-md shadow-blue-500/20">
            <Mic className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-slate-800 flex items-center gap-1.5">
              LinguistAI <span className="text-blue-600 px-1.5 py-0.5 rounded-md bg-blue-50 text-xs font-semibold tracking-normal border border-blue-100">Regional Pro</span>
            </h1>
          </div>
        </div>

        {/* Desktop Navigation Links */}
        <nav className="hidden md:flex gap-1 text-sm font-medium text-slate-500 bg-slate-100 p-1 rounded-lg">
          <button
            onClick={() => setActiveTab("studio")}
            className={`px-4 py-1.5 rounded-md flex items-center gap-2 transition-all ${
              activeTab === "studio"
                ? "bg-white text-blue-600 shadow-sm font-semibold"
                : "hover:text-slate-800"
            }`}
          >
            <Sparkles className="w-4 h-4" />
            Vocal Studio
          </button>
          <button
            onClick={() => setActiveTab("voices")}
            className={`px-4 py-1.5 rounded-md flex items-center gap-2 transition-all ${
              activeTab === "voices"
                ? "bg-white text-blue-600 shadow-sm font-semibold"
                : "hover:text-slate-800"
            }`}
          >
            <User className="w-4 h-4" />
            Indian & Nepali Voices
          </button>
          <button
            onClick={() => setActiveTab("coach")}
            className={`px-4 py-1.5 rounded-md flex items-center gap-2 transition-all ${
              activeTab === "coach"
                ? "bg-white text-blue-600 shadow-sm font-semibold"
                : "hover:text-slate-800"
            }`}
          >
            <BookOpen className="w-4 h-4" />
            Dialect Analyst Coach
            {recordBlob && !analysisResult && (
              <span className="w-2 h-2 bg-red-500 rounded-full animate-ping"></span>
            )}
          </button>
          <button
            onClick={() => setActiveTab("history")}
            className={`px-4 py-1.5 rounded-md flex items-center gap-2 transition-all ${
              activeTab === "history"
                ? "bg-white text-blue-600 shadow-sm font-semibold"
                : "hover:text-slate-800"
            }`}
          >
            <ListMusic className="w-4 h-4" />
            Library Vault
            {savedRecordings.length > 0 && (
              <span className="ml-1 text-[11px] bg-slate-200 text-slate-700 px-1.5 py-0.25 rounded-full font-mono font-bold">
                {savedRecordings.length}
              </span>
            )}
          </button>
        </nav>

        {/* Global Action items */}
        <div className="flex items-center gap-4">
          <div className="hidden lg:flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <span className="text-xs text-slate-500 font-mono">Gemini TTS Ready</span>
          </div>
          <div className="text-right hidden sm:block">
            <p className="text-[10px] text-slate-400 font-mono">Active Region</p>
            <p className="text-xs font-semibold text-slate-700">South Asia (IN / NP)</p>
          </div>
        </div>
      </header>

      {/* Error bar if present */}
      {errorMsg && (
        <div className="bg-red-50 border-y border-red-200 px-6 py-3 text-sm text-red-700 flex items-center gap-3" id="error_banner">
          <AlertTriangle className="w-5 h-5 text-red-500 shrink-0" />
          <div className="flex-1">{errorMsg}</div>
          <button
            onClick={() => setErrorMsg(null)}
            className="text-xs font-semibold bg-white border border-red-200 px-2.5 py-1 rounded hover:bg-red-100 text-red-800"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Mobile Top Navigation layout (shows up only on small screens) */}
      <div className="md:hidden flex overflow-x-auto border-b border-slate-200 bg-white p-2 shrink-0 gap-1 scrollbar-none">
        <button
          onClick={() => setActiveTab("studio")}
          className={`px-3 py-1.5 text-xs rounded-md shrink-0 font-medium ${
            activeTab === "studio" ? "bg-blue-50 text-blue-700 font-semibold" : "text-slate-600"
          }`}
        >
          Work Studio
        </button>
        <button
          onClick={() => setActiveTab("voices")}
          className={`px-3 py-1.5 text-xs rounded-md shrink-0 font-medium ${
            activeTab === "voices" ? "bg-blue-50 text-blue-700 font-semibold" : "text-slate-600"
          }`}
        >
          Voices
        </button>
        <button
          onClick={() => setActiveTab("coach")}
          className={`px-3 py-1.5 text-xs rounded-md shrink-0 font-medium ${
            activeTab === "coach" ? "bg-blue-50 text-blue-700 font-semibold" : "text-slate-600"
          }`}
        >
          Coach Analyst
        </button>
        <button
          onClick={() => setActiveTab("history")}
          className={`px-3 py-1.5 text-xs rounded-md shrink-0 font-medium ${
            activeTab === "history" ? "bg-blue-50 text-blue-700 font-semibold" : "text-slate-600"
          }`}
        >
          Library ({savedRecordings.length})
        </button>
      </div>

      {/* Main Container Workspace */}
      <main className="flex-1 flex flex-col lg:flex-row overflow-hidden" id="main_layout">
        
        {/* LEFT COLUMN: Input form & Script Editor (only visible when Studio active or on wide screens as main workspace) */}
        <section className={`flex-1 flex flex-col p-4 md:p-6 overflow-y-auto ${activeTab === "studio" ? "block" : "hidden lg:flex"}`} style={{ contentVisibility: 'auto' }}>
          
          {/* Header Script Label area */}
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-1 bg-slate-100 border border-slate-200 rounded text-xs font-bold text-slate-600 uppercase tracking-wider flex items-center gap-1.5">
                <FileAudio className="w-3.5 h-3.5" />
                TTS Script Desk
              </span>
              <span className="text-[11px] font-semibold text-blue-600 bg-blue-50 border border-blue-100 px-2 py-0.5 rounded-full">
                Custom Synthesizer
              </span>
            </div>
            <div className="text-xs text-slate-400 font-mono">
              {text.length} / 5000 characters
            </div>
          </div>

          {/* Core Text Input Container */}
          <div className="relative flex-1 min-h-[160px] md:min-h-[200px] bg-white border border-slate-200 rounded-xl p-4 shadow-sm flex flex-col focus-within:border-blue-400 focus-within:ring-2 focus-within:ring-blue-100 transition-all">
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Type your Regional script text here. Let's make extremely human Indian or Nepali audio speech."
              className="w-full flex-grow text-base md:text-lg leading-relaxed text-slate-700 placeholder-slate-400 resize-none outline-none"
              maxLength={5000}
            />
            
            {/* Native language tips block inside script input */}
            <div className="mt-3 pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
              <div className="flex items-center gap-1">
                <Info className="w-3.5 h-3.5 text-slate-400" />
                <span>Supports natural punctuation: periods, questions, and commas to add authentic pacing.</span>
              </div>
              <button
                onClick={() => setText("")}
                className="text-slate-400 hover:text-red-500 font-semibold"
              >
                Clear Script
              </button>
            </div>
          </div>

          {/* Quick Script Presets Section dynamically loaded by Language Selection */}
          <div className="mt-4 bg-slate-50 border border-slate-200/60 rounded-xl p-3 md:p-4">
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
              Quick testing scripts ({selectedLanguage}):
            </p>
            <div className="flex flex-wrap gap-2">
              {(SAMPLE_SCRIPTS[selectedLanguage] || SAMPLE_SCRIPTS["All"]).map((preset, idx) => (
                <button
                  key={idx}
                  onClick={() => applyScriptTextPreset(preset.text)}
                  className="bg-white hover:bg-slate-100 border border-slate-200 px-3 py-1.5 rounded-lg text-xs font-medium text-slate-700 text-left transition-colors max-w-full truncate shadow-sm"
                  title={preset.text}
                >
                  {preset.label}: <span className="text-slate-500 font-light italic truncate">{preset.text}</span>
                </button>
              ))}
              {selectedLanguage !== "All" && SAMPLE_SCRIPTS["All"].map((preset, idx) => (
                <button
                  key={`all-${idx}`}
                  onClick={() => applyScriptTextPreset(preset.text)}
                  className="bg-white hover:bg-slate-100 border border-slate-200 px-3 py-1.5 rounded-lg text-xs font-medium text-slate-700 text-left transition-colors max-w-full truncate shadow-sm"
                  title={preset.text}
                >
                  Global English: <span className="text-slate-500 font-light italic truncate">{preset.text}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Advanced Synthesis Tuning Panel */}
          <div className="mt-4 bg-white border border-slate-200 rounded-xl p-4 shadow-sm" style={{ contentVisibility: 'auto' }}>
            <div className="flex items-center gap-2 mb-3">
              <Sliders className="w-4 h-4 text-slate-500" />
              <h3 className="text-sm font-bold text-slate-700 uppercase tracking-wider">Accent & Vocal Inflection Tuning</h3>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Language Selector */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-500 uppercase flex items-center gap-1">
                  <Globe className="w-3.5 h-3.5 text-blue-500" />
                  Primary Language Target
                </label>
                <select
                  value={selectedLanguage}
                  onChange={(e) => setSelectedLanguage(e.target.value as any)}
                  className="w-full border border-slate-200 rounded-lg p-2.5 text-sm bg-white font-medium text-slate-800 focus:border-blue-500 outline-none transition-all"
                >
                  <option value="Hindi">Hindi (भारत / India)</option>
                  <option value="Nepali">Nepali (नेपाल / Nepal)</option>
                  <option value="English (Indian)">English (Indian Accent / भारत)</option>
                  <option value="Bengali">Bengali (বাংলা / West Bengal)</option>
                  <option value="Tamil">Tamil (தமிழ் / Tamil Nadu)</option>
                </select>
              </div>

              {/* Tone selection */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-500 uppercase flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                  Indian/Nepali Speaking Tone
                </label>
                <select
                  value={selectedTone}
                  onChange={(e) => setSelectedTone(e.target.value)}
                  className="w-full border border-slate-200 rounded-lg p-2.5 text-sm bg-white font-medium text-slate-800 focus:border-blue-500 outline-none transition-all"
                >
                  {TONE_OPTIONS.map((tone) => (
                    <option key={tone.id} value={tone.id}>
                      {tone.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Speech speed constraint */}
              <div className="col-span-1 md:col-span-2 space-y-2 pt-2 border-t border-slate-100">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-bold text-slate-500 uppercase">Speed pacing constraint</span>
                  <span className="font-mono font-semibold bg-slate-100 px-2 py-0.5 rounded text-blue-700 border border-slate-200">
                    {pacingRate}x Rate
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-xs text-slate-400">Slow (0.8x)</span>
                  <input
                    type="range"
                    min="0.8"
                    max="1.5"
                    step="0.05"
                    value={pacingRate}
                    onChange={(e) => setPacingRate(parseFloat(e.target.value))}
                    className="flex-1 accent-blue-600 h-2 bg-slate-150 rounded-lg cursor-pointer"
                  />
                  <span className="text-xs text-slate-400">Fast (1.5x)</span>
                </div>
              </div>
            </div>

            {/* Quick stats details of chosen setting */}
            <div className="mt-4 p-3 bg-blue-50/50 border border-blue-100/60 rounded-lg flex items-start gap-2.5">
              <div className="w-2.5 h-2.5 rounded-full bg-blue-500 mt-1 animate-pulse"></div>
              <p className="text-xs text-blue-800 leading-relaxed">
                Selected configuration: <span className="font-semibold">{selectedVoice.name}</span> will voice this script using high fidelity <span className="lowercase">{selectedVoice.prebuiltVoice}</span> waves configured with details for <span className="font-semibold">{TONE_OPTIONS.find(t=>t.id===selectedTone)?.name}</span>.
              </p>
            </div>
          </div>

          {/* Trigger Synthesis Section */}
          <div className="mt-5 flex flex-col sm:flex-row items-center gap-4">
            <button
              onClick={generateTextToSpeech}
              disabled={isGenerating || text.trim() === ""}
              className="w-full sm:w-auto px-8 py-4 bg-blue-600 text-white font-bold rounded-xl shadow-lg shadow-blue-500/10 hover:bg-blue-700 hover:shadow-blue-500/20 disabled:bg-slate-200 disabled:text-slate-400 disabled:shadow-none transition-all flex items-center justify-center gap-3 text-base duration-150"
            >
              {isGenerating ? (
                <>
                  <div className="w-5 h-5 border-3 border-white/30 border-t-white rounded-full animate-spin"></div>
                  <span>Synthesizing Authentic Speech...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-5 h-5 mr-0.5 text-yellow-300" />
                  <span>Generate Human-Like Voice</span>
                </>
              )}
            </button>
            
            {/* Real-time generator indicator state */}
            {isGenerating && (
              <div className="flex-1 p-3 bg-slate-100 rounded-xl border border-slate-200 text-xs text-slate-600 flex items-center gap-3">
                <div className="flex gap-1">
                  <span className="w-1.5 h-3 bg-blue-500 rounded-full animate-pulse"></span>
                  <span className="w-1.5 h-3 bg-blue-500 rounded-full animate-pulse delay-100"></span>
                  <span className="w-1.5 h-3 bg-blue-500 rounded-full animate-pulse delay-200"></span>
                </div>
                <div className="truncate font-mono">
                  State: <span className="font-bold text-slate-800">{generatorStep}</span>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* MIDDLE/RIGHT PANEL: Dynamic according to selected Navigation Tab */}
        
        {/* Studio Side Desk (If Tab is Studio: Shows Direct Voice Selection + Microphonic Voice Recording Deck) */}
        {activeTab === "studio" && (
          <aside className="w-full lg:w-[380px] shrink-0 border-t lg:border-t-0 lg:border-l border-slate-200 bg-slate-50/70 p-4 md:p-6 flex flex-col gap-5 overflow-y-auto">
            
            {/* 1. Quick Live Voice Selection Grid */}
            <div>
              <div className="flex justify-between items-center mb-3">
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest">
                  Assigned Voice Model
                </h3>
                <button
                  onClick={() => setActiveTab("voices")}
                  className="text-xs text-blue-600 hover:text-blue-700 font-bold flex items-center gap-0.5"
                >
                  Browse All <ChevronRight className="w-3 h-3" />
                </button>
              </div>

              {/* Small grid selection list */}
              <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1">
                {VOICE_PROFILES.slice(0, 4).map((profile) => {
                  const isChosen = selectedVoice.id === profile.id;
                  return (
                    <div
                      key={profile.id}
                      onClick={() => {
                        setSelectedVoice(profile);
                        setSelectedLanguage(profile.language);
                      }}
                      className={`relative p-2.5 bg-white border rounded-xl shadow-xs flex items-center gap-3 cursor-pointer transition-all ${
                        isChosen
                          ? "border-blue-600 ring-4 ring-blue-50"
                          : "border-slate-200 hover:border-slate-350"
                      }`}
                    >
                      {/* Avatar Indicator */}
                      <div className={`w-9 h-9 rounded-lg flex items-center justify-center font-bold text-sm border shrink-0 ${profile.avatarColor}`}>
                        {profile.name[0]}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <p className="text-sm font-bold text-slate-800 truncate">{profile.name}</p>
                          <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400">
                            {profile.gender}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-500 truncate font-mono">
                          {profile.language} • {profile.description}
                        </p>
                      </div>
                      
                      {isChosen && (
                        <div className="bg-blue-600 rounded-full p-1 text-white shrink-0">
                          <Check className="w-3 h-3 stroke-[3]" />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* 2. LIVE VOICE RECORDER DECK */}
            <div className="bg-white border border-slate-200 rounded-2xl p-4 md:p-5 shadow-sm flex flex-col gap-4 relative overflow-hidden">
              <div className="absolute top-0 left-0 right-0 h-1.5 bg-blue-500 bg-gradient-to-r from-blue-500 to-indigo-600"></div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className={`w-2.5 h-2.5 rounded-full ${isRecording ? "bg-red-500 animate-ping" : "bg-slate-400"}`}></div>
                  <h3 className="text-xs font-bold text-slate-600 uppercase tracking-widest">
                    Interactive Mic Recorder
                  </h3>
                </div>
                <span className="text-xs font-mono font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded border border-slate-200">
                  {formatTrackDuration(recordDuration)}
                </span>
              </div>

              {/* Status display or live animations */}
              <div className="bg-slate-50 rounded-xl p-4 flex flex-col items-center justify-center text-center py-6 border border-slate-100">
                {isRecording ? (
                  <>
                    <p className="text-xs font-bold text-red-500 mb-2 uppercase tracking-wide">
                      Recording client audio...
                    </p>
                    
                    {/* Bouncing audio level indicators */}
                    <div className="flex items-center gap-1 h-12 mb-2 justify-center">
                      {audioLevels.map((val, i) => (
                        <div
                          key={i}
                          className="w-1 bg-red-500 rounded-full transition-all duration-75"
                          style={{
                            height: `${Math.max(4, val)}%`,
                            transformOrigin: "center"
                          }}
                        />
                      ))}
                    </div>
                    <p className="text-xs text-slate-500 italic max-w-xs">
                      "Speak clearly. Let's analyze your regional dialect, rhythm, and tone pronunciation!"
                    </p>
                  </>
                ) : recordBlob ? (
                  <>
                    <p className="text-xs font-bold text-emerald-600 mb-1.5 uppercase flex items-center justify-center gap-1">
                      <CheckCircle className="w-4 h-4" /> Recording saved locally!
                    </p>
                    <p className="text-xs text-slate-500 max-w-xs mb-3">
                      Your recording is safely preserved. Trigger the AI Coach to check pronunciation & accent pacing.
                    </p>
                    
                    {/* Analysis actions */}
                    <div className="flex flex-col sm:flex-row gap-2 w-full justify-center">
                      <button
                        onClick={() => {
                          const latest = savedRecordings.find(s => s.source === 'mic_recording');
                          if (latest) {
                            analyzeVoiceRecording(latest);
                          }
                        }}
                        disabled={isAnalyzing}
                        className="bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs py-2 px-3.5 rounded-lg flex items-center justify-center gap-1.5 shadow-sm shadow-blue-500/10"
                      >
                        {isAnalyzing ? (
                          <>
                            <div className="w-3.5 h-3.5 border-2 border-white/20 border-t-white rounded-full animate-spin"></div>
                            <span>Analyzing...</span>
                          </>
                        ) : (
                          <>
                            <Sparkles className="w-3.5 h-3.5" />
                            <span>Run AI Pronunciation Coach</span>
                          </>
                        )}
                      </button>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="w-10 h-10 bg-slate-100 hover:bg-slate-200 rounded-full flex items-center justify-center text-slate-400 mb-2">
                      <Mic className="w-5 h-5" />
                    </div>
                    <p className="text-xs font-bold text-slate-700">Ready to Record Voice</p>
                    <p className="text-[11px] text-slate-400 max-w-xs mt-1">
                      Click the Record button to start speaking Hindi, Nepali, or regional English.
                    </p>
                  </>
                )}
              </div>

              {/* Record action buttons */}
              <div className="flex items-center justify-center gap-4">
                {isRecording ? (
                  <button
                    onClick={stopRecordingTrack}
                    className="w-14 h-14 bg-red-650 hover:bg-red-700 rounded-full flex items-center justify-center text-white shadow-lg shadow-red-500/25 border-4 border-red-50"
                  >
                    <Square className="w-5 h-5 fill-white" />
                  </button>
                ) : (
                  <button
                    onClick={startRecordingTrack}
                    disabled={isGenerating}
                    className="w-14 h-14 bg-red-500 hover:bg-red-650 rounded-full flex items-center justify-center text-white shadow-lg hover:scale-105 active:scale-95 transition-all shadow-red-500/20 border-4 border-red-100 disabled:opacity-50"
                  >
                    <Mic className="w-6 h-6 animate-pulse" />
                  </button>
                )}
              </div>
            </div>

            {/* 3. QUICK STATIC SUMMARY OF HISTORIC RECORDINGS */}
            <div className="mt-2 border-t border-slate-200/80 pt-4">
              <div className="flex items-center justify-between mb-2">
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest">
                  Recent Vault Activities
                </h4>
                <button
                  onClick={() => setActiveTab("history")}
                  className="text-xs text-blue-600 hover:text-blue-700 font-bold"
                >
                  View All ({savedRecordings.length})
                </button>
              </div>

              {savedRecordings.length === 0 ? (
                <div className="text-center py-4 bg-slate-100/50 rounded-xl border border-dashed border-slate-200">
                  <p className="text-[11px] text-slate-400">Vault file empty.</p>
                </div>
              ) : (
                <div className="space-y-1.5">
                  {savedRecordings.slice(0, 3).map((recording) => {
                    const isPlayingCurrent = currentPlayTrack?.id === recording.id;
                    return (
                      <div
                        key={recording.id}
                        onClick={() => handlePlayTrack(recording)}
                        className={`flex items-center justify-between p-2 rounded-lg text-xs cursor-pointer transition-colors ${
                          isPlayingCurrent ? "bg-blue-50 border border-blue-200/50" : "bg-white hover:bg-slate-100 border border-slate-100"
                        }`}
                      >
                        <div className="flex items-center gap-2 truncate flex-grow">
                          <span className={`w-2 h-2 rounded-full shrink-0 ${recording.source === 'ai_tts' ? 'bg-blue-500' : 'bg-rose-500'}`}></span>
                          <span className="truncate font-medium text-slate-705 text-left">{recording.title}</span>
                        </div>
                        <div className="flex items-center gap-2 text-slate-400 font-mono text-[10px] ml-2">
                          <span>{formatTrackDuration(recording.duration || 3)}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </aside>
        )}

        {/* VOICE LIBRARY TAB CARD GRID */}
        {activeTab === "voices" && (
          <section className="flex-1 p-4 md:p-6 overflow-y-auto" style={{ contentVisibility: 'auto' }}>
            <div className="mb-6">
              <span className="px-2.5 py-1 bg-teal-50 text-teal-700 rounded text-xs font-semibold border border-teal-100 uppercase tracking-wider">
                Regional Voice Library
              </span>
              <h2 className="text-xl md:text-2xl font-bold text-slate-800 mt-2">
                High Fidelity South Asian Presenters
              </h2>
              <p className="text-sm text-slate-500 mt-1 max-w-2xl">
                LinguistAI leverages professional prebuilt sound profiles calibrated directly to Indian and Nepali cultural regions, rendering native phonetic phrasing smoothly.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {VOICE_PROFILES.map((profile) => {
                const isSelected = selectedVoice.id === profile.id;
                return (
                  <div
                    key={profile.id}
                    onClick={() => {
                      setSelectedVoice(profile);
                      setSelectedLanguage(profile.language);
                    }}
                    className={`bg-white border rounded-2xl p-5 shadow-xs flex flex-col justify-between cursor-pointer transition-all duration-200 relative overflow-hidden group hover:shadow-md ${
                      isSelected
                        ? "border-blue-600 ring-4 ring-blue-50"
                        : "border-slate-200 hover:border-slate-350"
                    }`}
                  >
                    {isSelected && (
                      <div className="absolute top-0 right-0 bg-blue-600 text-white text-[10px] font-bold px-3 py-1 rounded-bl-xl uppercase tracking-wider">
                        Active Profile
                      </div>
                    )}

                    <div>
                      {/* Avatar Circle & Indicator Header */}
                      <div className="flex items-center gap-3.5 mb-4">
                        <div className={`w-11 h-11 rounded-xl flex items-center justify-center font-bold text-base border ${profile.avatarColor}`}>
                          {profile.name[0]}
                        </div>
                        <div>
                          <h3 className="font-bold text-slate-800 text-base">{profile.name} voice</h3>
                          <div className="flex items-center gap-1.5 mt-0.5">
                            <span className="bg-slate-100 border border-slate-200 px-1.5 py-0.5 rounded text-[10px] font-mono text-slate-600">
                              {profile.language}
                            </span>
                            <span className="text-xs text-slate-500 font-medium">
                              {profile.gender}
                            </span>
                          </div>
                        </div>
                      </div>

                      <p className="text-sm text-slate-600 leading-relaxed min-h-[40px]">
                        "{profile.description}"
                      </p>
                    </div>

                    <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between text-xs">
                      <span className="text-slate-400 font-mono">
                        Base: {profile.prebuiltVoice}
                      </span>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedVoice(profile);
                          setSelectedLanguage(profile.language);
                          setActiveTab("studio");
                        }}
                        className={`font-semibold py-1.5 px-3 rounded-lg border transition-colors ${
                          isSelected
                            ? "bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-100"
                            : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
                        }`}
                      >
                        Use in Studio
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Quick Informational block about models */}
            <div className="mt-6 md:mt-8 p-5 bg-blue-50 border border-blue-100 rounded-2xl flex items-start gap-4" style={{ contentVisibility: 'auto' }}>
              <div className="w-10 h-10 bg-blue-100 text-blue-600 rounded-lg flex items-center justify-center shrink-0">
                <Info className="w-5 h-5" />
              </div>
              <div>
                <h4 className="font-bold text-blue-800 text-sm">Empowering Local Phonetics & Pitch</h4>
                <p className="text-xs text-blue-700 mt-1 leading-relaxed">
                  Authentic pronunciation requires precise duration spacing. Adjust the <span className="font-semibold">Speech speed slider</span> in the Vocal Studio to calibrate speech rhythm depending on local speech dynamics. Text-To-Speech is generated utilizing robust AI 24,000Hz WAV configurations.
                </p>
              </div>
            </div>
          </section>
        )}

        {/* DIALECT ANALYST COACH TAB */}
        {activeTab === "coach" && (
          <section className="flex-1 p-4 md:p-6 overflow-y-auto" style={{ contentVisibility: 'auto' }}>
            <div className="mb-5">
              <span className="px-2.5 py-1 bg-purple-50 text-purple-700 rounded text-xs font-semibold border border-purple-100 uppercase tracking-wider">
                Prerecorded Feedback System
              </span>
              <h2 className="text-xl md:text-2xl font-bold text-slate-800 mt-2">
                Dialect Coach Analyst Feedback
              </h2>
              <p className="text-xs md:text-sm text-slate-500 mt-1">
                Listen to your recorded clips, send them safely to the Gemini Model Voice Coach, and receive instant linguistic reviews regarding language metrics.
              </p>
            </div>

            {/* Coaching analysis card output */}
            {analysisResult ? (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
                {/* Score panel */}
                <div className="lg:col-span-1 bg-white border border-slate-200 rounded-2xl p-5 shadow-sm flex flex-col gap-4">
                  <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest">
                    Vocal Metrics Diagnosed
                  </h3>
                  
                  <div className="space-y-4">
                    {/* Language metric */}
                    <div className="border-b border-slate-100 pb-3">
                      <p className="text-xs font-bold text-slate-400 uppercase">Detected Language Base</p>
                      <p className="text-base font-bold text-slate-800 mt-0.5">{analysisResult.language || "Undetected"}</p>
                    </div>

                    {/* Accent characteristics metric */}
                    <div className="border-b border-slate-100 pb-3">
                      <p className="text-xs font-bold text-slate-400 uppercase">Accent Classification</p>
                      <p className="text-sm font-semibold text-blue-600 mt-0.5">{analysisResult.accent || "Standard accent profile"}</p>
                    </div>

                    {/* Pace speed metric */}
                    <div>
                      <p className="text-xs font-bold text-slate-400 uppercase">Speaking Tempo Flow</p>
                      <p className="text-sm font-semibold text-emerald-600 mt-0.5">{analysisResult.pace || "Clearly paced"}</p>
                    </div>
                  </div>

                  {/* Run analysis feedback trigger again */}
                  <div className="mt-4 pt-4 border-t border-slate-100">
                    <button
                      onClick={() => {
                        if (currentPlayTrack) {
                          analyzeVoiceRecording(currentPlayTrack);
                        }
                      }}
                      disabled={isAnalyzing}
                      className="w-full py-2.5 bg-slate-100 hover:bg-slate-200 rounded-xl text-xs font-bold text-slate-700 transition-colors flex items-center justify-center gap-1.5"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      Re-Analyze Recording
                    </button>
                  </div>
                </div>

                {/* Analysis coaching panel */}
                <div className="lg:col-span-2 bg-white border border-slate-200 rounded-2xl p-5 shadow-sm flex flex-col justify-between">
                  <div>
                    <h3 className="text-xs font-bold text-purple-600 uppercase tracking-widest mb-3 flex items-center gap-1.5">
                      <Sparkles className="w-4 h-4 text-purple-500 animate-pulse" />
                      Dynamic AI Accent Analysis & Coaching
                    </h3>

                    <div className="bg-slate-50 border border-slate-200 p-4 rounded-xl mb-4">
                      <h4 className="text-xs font-bold text-slate-400 uppercase mb-1">
                        Speech Script Transcription
                      </h4>
                      <p className="text-base font-medium italic text-slate-700 leading-relaxed">
                        "{analysisResult.transcription || "[No clear speech audible or detected. Try speaking closer to your mic!]"}"
                      </p>
                    </div>

                    <div className="space-y-3">
                      <h4 className="text-xs font-bold text-slate-400 uppercase">
                        Constructive Coaching Tips (Pronunciation & Rhythm)
                      </h4>
                      <p className="text-sm text-slate-650 leading-relaxed whitespace-pre-line bg-purple-50/50 p-4 rounded-xl border border-purple-100 text-purple-950">
                        {analysisResult.coaching || "Your pronunciation sounds authentic. Consider emphasizing trailing vowels slightly less to align with contemporary Indian vocal production formats."}
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 pt-4 border-t border-slate-100 flex justify-between items-center text-xs text-slate-400">
                    <span>Active Target: {currentPlayTrack?.title}</span>
                    <button
                      onClick={() => {
                        if (currentPlayTrack) {
                          downloadTrackFile(currentPlayTrack);
                        }
                      }}
                      className="text-blue-600 hover:text-blue-700 font-bold flex items-center gap-1"
                    >
                      <Download className="w-3.5 h-3.5" /> Download Audio File
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center py-12 bg-white rounded-2xl border border-slate-200 shadow-xs max-w-xl mx-auto flex flex-col items-center">
                <div className="w-12 h-12 bg-purple-50 rounded-full flex items-center justify-center text-purple-600 mb-3 border border-purple-100">
                  <BookOpen className="w-6 h-6" />
                </div>
                <h3 className="text-base font-bold text-slate-800">No Custom Recording Analyzed Yet</h3>
                <p className="text-xs text-slate-500 max-w-md mt-1.5 leading-relaxed">
                  Record your voice using the microphone on the <span className="font-semibold text-blue-600 hover:underline cursor-pointer" onClick={()=>setActiveTab("studio")}>Vocal Studio desk tab</span>, select it, and tap "Run AI Pronunciation Coach" to gain speech metrics.
                </p>
                <button
                  onClick={() => setActiveTab("studio")}
                  className="mt-4 px-4 py-2 bg-blue-600 text-white text-xs font-bold rounded-lg hover:bg-blue-700"
                >
                  Go to Vocal Studio
                </button>
              </div>
            )}
          </section>
        )}

        {/* VAULT HISTORY TAB */}
        {activeTab === "history" && (
          <section className="flex-1 p-4 md:p-6 overflow-y-auto" style={{ contentVisibility: 'auto' }}>
            <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <span className="px-2.5 py-1 bg-emerald-50 text-emerald-700 border border-emerald-100 rounded text-xs font-semibold uppercase tracking-wider">
                  Local Storage Vault
                </span>
                <h2 className="text-xl md:text-2xl font-bold text-slate-800 mt-2">
                  Stored Recording Library
                </h2>
                <p className="text-xs md:text-sm text-slate-500 mt-0.5">
                  Preserved directly inside your browser database (IndexedDB). High capacity persistent storage.
                </p>
              </div>

              {/* Filtering / Search controls */}
              <div className="relative shrink-0">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="text"
                  placeholder="Search scripts & vault files..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9 pr-4 py-2 bg-white border border-slate-200 rounded-lg text-xs font-medium w-full sm:w-60 focus:border-blue-500 outline-none"
                />
              </div>
            </div>

            {filteredHistory.length === 0 ? (
              <div className="text-center py-12 bg-white rounded-2xl border border-slate-200 shadow-xs max-w-xl mx-auto">
                <p className="text-sm font-semibold text-slate-750">No files matched your search query.</p>
                <p className="text-xs text-slate-400 mt-1">Try resetting the input filter or record a new test audio.</p>
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery("")}
                    className="mt-3 px-3.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-lg"
                  >
                    Clear Filter
                  </button>
                )}
              </div>
            ) : (
              <div className="space-y-2.5">
                {filteredHistory.map((rec) => {
                  const isPlayingThis = currentPlayTrack?.id === rec.id;
                  return (
                    <div
                      key={rec.id}
                      onClick={() => handlePlayTrack(rec)}
                      className={`p-4 bg-white border rounded-xl shadow-xs hover:border-slate-300 transition-all cursor-pointer flex flex-col md:flex-row md:items-center justify-between gap-4 ${
                        isPlayingThis ? "ring-2 ring-blue-500 border-blue-500 bg-blue-50/5" : "border-slate-200"
                      }`}
                    >
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className={`px-2 py-0.5 text-[10px] uppercase font-bold tracking-wider rounded border ${
                            rec.source === "ai_tts"
                              ? "bg-blue-50 text-blue-700 border-blue-100"
                              : "bg-rose-50 text-rose-700 border-rose-100"
                          }`}>
                            {rec.source === "ai_tts" ? "AI Generated TTS" : "Microphone Capture"}
                          </span>
                          <span className="text-xs text-slate-400 font-mono">
                            {new Date(rec.timestamp).toLocaleString("en-US", {
                              month: "short",
                              day: "numeric",
                              hour: "2-digit",
                              minute: "2-digit"
                            })}
                          </span>
                        </div>

                        <h3 className="font-bold text-slate-800 text-base mt-1.5 flex items-center gap-2">
                          {rec.title}
                          {rec.voiceName && (
                            <span className="font-normal text-xs text-slate-500 font-mono">
                              ({rec.voiceName})
                            </span>
                          )}
                        </h3>

                        <p className="text-xs text-slate-600 line-clamp-1 mt-1 font-mono hover:line-clamp-none transition-all">
                          {rec.source === "ai_tts" ? rec.text : `Spoken Transcription: ${rec.transcription || "Click analysis coach to load transcript"}`}
                        </p>
                      </div>

                      <div className="flex items-center gap-2 self-end md:self-center shrink-0">
                        {/* Status Coach diagnostic tag */}
                        {rec.source === "mic_recording" && !rec.transcription && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              analyzeVoiceRecording(rec);
                            }}
                            className="text-[11px] font-bold text-purple-700 bg-purple-50 hover:bg-purple-100 border border-purple-100 py-1.5 px-2.5 rounded-lg flex items-center gap-1 shrink-0"
                          >
                            <Sparkles className="w-3.5 h-3.5" /> Analyze Dialect
                          </button>
                        )}

                        <span className="text-xs font-mono font-bold text-slate-500 bg-slate-100 px-2 py-1 rounded border border-slate-200">
                          {formatTrackDuration(rec.duration || 3)}
                        </span>

                        {/* Download button */}
                        <button
                          onClick={(e) => downloadTrackFile(rec, e)}
                          className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center shrink-0"
                          title="Download Audio WAV file"
                        >
                          <Download className="w-4 h-4" />
                        </button>

                        {/* Trash button */}
                        <button
                          onClick={(e) => deleteSavedTrack(rec.id, e)}
                          className="w-8 h-8 rounded-lg bg-red-50 hover:bg-red-100 text-red-600 flex items-center justify-center shrink-0"
                          title="Delete permanently"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        )}
      </main>

      {/* PERSISTENT MASTER AUDIO CONTROLLER (Fixed / Docked Footer Deck at all times) */}
      <footer className="h-24 bg-slate-900 text-white flex flex-col md:flex-row items-center px-4 md:px-6 gap-3 md:gap-6 shrink-0 z-10 sticky bottom-0 border-t border-slate-800" id="media_playback_deck">
        
        {/* Playback Control Buttons */}
        <div className="flex items-center gap-3 md:gap-4 justify-between w-full md:w-auto mt-2 md:mt-0">
          <div className="flex items-center gap-3">
            <button
              onClick={handleTogglePlay}
              disabled={!currentPlayTrack}
              className="w-12 h-12 rounded-full bg-blue-600 flex items-center justify-center shadow-md shadow-blue-500/20 hover:bg-blue-500 disabled:bg-slate-800 disabled:text-slate-600 hover:scale-105 active:scale-95 transition-all outline-none"
              title={isPlaying ? "Pause" : "Play"}
            >
              {isPlaying ? (
                <Pause className="w-5 h-5 fill-white stroke-none" />
              ) : (
                <Play className="w-5 h-5 fill-white stroke-none ml-0.5" />
              )}
            </button>
            
            <div className="min-w-0 max-w-[150px] md:max-w-[200px]">
              <p className="text-xs font-bold text-white truncate">
                {currentPlayTrack ? currentPlayTrack.title : "No audio loaded"}
              </p>
              <p className="text-[10px] text-slate-400 mt-0.5 truncate">
                {currentPlayTrack ? (currentPlayTrack.source === "ai_tts" ? `Synthesized (${currentPlayTrack.voiceName})` : "Microphone capture") : "Select a file to play"}
              </p>
            </div>
          </div>

          {/* Quick interactive speed tuning metric */}
          {currentPlayTrack && (
            <div className="flex items-center gap-1.5 text-xs text-slate-400 font-mono bg-slate-800 px-2 py-1 rounded">
              <span>Speed:</span>
              <select
                value={playbackRate}
                onChange={(e) => setPlaybackRate(parseFloat(e.target.value))}
                className="bg-transparent border-none text-white font-bold cursor-pointer outline-none"
              >
                <option value="0.8">0.8x</option>
                <option value="1.0">1.0x</option>
                <option value="1.2">1.2x</option>
                <option value="1.5">1.5x</option>
              </select>
            </div>
          )}
        </div>

        {/* Track Progression seeking layout */}
        <div className="flex-1 flex items-center gap-3 w-full self-stretch md:self-auto py-1 md:py-0">
          <span className="text-[10px] text-slate-400 font-mono shrink-0">
            {formatTrackDuration(currentTime)}
          </span>
          
          <input
            type="range"
            min="0"
            max={duration || 100}
            step="0.05"
            value={currentTime}
            onChange={handleSeekChange}
            disabled={!currentPlayTrack}
            className="flex-1 accent-blue-500 h-1 bg-slate-755 rounded-lg cursor-pointer disabled:opacity-30 self-center"
          />

          <span className="text-[10px] text-slate-400 font-mono shrink-0">
            {formatTrackDuration(duration)}
          </span>
        </div>

        {/* High quality quick downloads */}
        <div className="flex items-center gap-3 mt-1 md:mt-0 mb-2 md:mb-0 w-full md:w-auto justify-end">
          {currentPlayTrack && (
            <button
              onClick={() => downloadTrackFile(currentPlayTrack)}
              className="px-4.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-xs font-semibold rounded-lg border border-slate-700 text-slate-300 flex items-center gap-1.5 transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              Download Audio
            </button>
          )}
          {currentPlayTrack?.source === "mic_recording" && !currentPlayTrack.transcription && (
            <button
              onClick={() => analyzeVoiceRecording(currentPlayTrack)}
              disabled={isAnalyzing}
              className="px-4.5 py-1.5 bg-blue-600 hover:bg-blue-500 text-xs font-bold rounded-lg text-white flex items-center gap-1.5 shadow-md shadow-blue-500/10"
            >
              <Sparkles className="w-3.5 h-3.5" />
              Analyze Accent
            </button>
          )}
        </div>
      </footer>
    </div>
  );
}
