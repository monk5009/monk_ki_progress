import { Suspense, lazy } from 'react';

const PercentageCalculator = lazy(() =>
  import('./PercentageCalculator').then((m) => ({ default: m.PercentageCalculator }))
);
const AgeCalculator = lazy(() =>
  import('./AgeCalculator').then((m) => ({ default: m.AgeCalculator }))
);
const GstCalculator = lazy(() =>
  import('./GstCalculator').then((m) => ({ default: m.GstCalculator }))
);
const EmiCalculator = lazy(() =>
  import('./EmiCalculator').then((m) => ({ default: m.EmiCalculator }))
);
const DiscountCalculator = lazy(() =>
  import('./DiscountCalculator').then((m) => ({ default: m.DiscountCalculator }))
);
const LengthConverter = lazy(() =>
  import('./LengthConverter').then((m) => ({ default: m.LengthConverter }))
);
const FeetToCmConverter = lazy(() =>
  import('./FeetToCmConverter').then((m) => ({ default: m.FeetToCmConverter }))
);
const HeightConverter = lazy(() =>
  import('./HeightConverter').then((m) => ({ default: m.HeightConverter }))
);
const OnlineRuler = lazy(() =>
  import('./OnlineRuler').then((m) => ({ default: m.OnlineRuler }))
);
const LandAreaConverter = lazy(() =>
  import('./LandAreaConverter').then((m) => ({ default: m.LandAreaConverter }))
);
const ImageCompressor = lazy(() =>
  import('./ImageCompressor').then((m) => ({ default: m.ImageCompressor }))
);
const ImageResizer = lazy(() =>
  import('./ImageResizer').then((m) => ({ default: m.ImageResizer }))
);
const PhotoSizeReducerKb = lazy(() =>
  import('./PhotoSizeReducerKb').then((m) => ({ default: m.PhotoSizeReducerKb }))
);
const JpgToPdf = lazy(() =>
  import('./JpgToPdf').then((m) => ({ default: m.JpgToPdf }))
);
const PdfCompressor = lazy(() =>
  import('./PdfCompressor').then((m) => ({ default: m.PdfCompressor }))
);
const PdfMerger = lazy(() =>
  import('./PdfMerger').then((m) => ({ default: m.PdfMerger }))
);
const PdfSplitter = lazy(() =>
  import('./PdfSplitter').then((m) => ({ default: m.PdfSplitter }))
);
const WordCounter = lazy(() =>
  import('./WordCounter').then((m) => ({ default: m.WordCounter }))
);
const JsonFormatter = lazy(() =>
  import('./JsonFormatter').then((m) => ({ default: m.JsonFormatter }))
);
const SpinWheel = lazy(() =>
  import('./SpinWheel').then((m) => ({ default: m.SpinWheel }))
);
const DiceRoller = lazy(() =>
  import('./DiceRoller').then((m) => ({ default: m.DiceRoller }))
);
const CoinFlip = lazy(() =>
  import('./CoinFlip').then((m) => ({ default: m.CoinFlip }))
);
const TallyCounter = lazy(() =>
  import('./TallyCounter').then((m) => ({ default: m.TallyCounter }))
);
const PomodoroTimer = lazy(() =>
  import('./PomodoroTimer').then((m) => ({ default: m.PomodoroTimer }))
);
const StopwatchTool = lazy(() =>
  import('./StopwatchTool').then((m) => ({ default: m.StopwatchTool }))
);
const FlipClock = lazy(() =>
  import('./FlipClock').then((m) => ({ default: m.FlipClock }))
);
const SymbolPicker = lazy(() =>
  import('./SymbolPicker').then((m) => ({ default: m.SymbolPicker }))
);
const FontGenerator = lazy(() =>
  import('./FontGenerator').then((m) => ({ default: m.FontGenerator }))
);
const WhiteboardTool = lazy(() =>
  import('./WhiteboardTool').then((m) => ({ default: m.WhiteboardTool }))
);
const QrCodeGenerator = lazy(() =>
  import('./QrCodeGenerator').then((m) => ({ default: m.QrCodeGenerator }))
);
const LedBanner = lazy(() =>
  import('./LedBanner').then((m) => ({ default: m.LedBanner }))
);
const AnalogClock = lazy(() =>
  import('./AnalogClock').then((m) => ({ default: m.AnalogClock }))
);
const DigitalStandbyClock = lazy(() =>
  import('./DigitalStandbyClock').then((m) => ({ default: m.DigitalStandbyClock }))
);
const CountdownTimer = lazy(() =>
  import('./CountdownTimer').then((m) => ({ default: m.CountdownTimer }))
);
const TimeZoneConverter = lazy(() =>
  import('./TimeZoneConverter').then((m) => ({ default: m.TimeZoneConverter }))
);
const RandomNumberGenerator = lazy(() =>
  import('./RandomNumberGenerator').then((m) => ({ default: m.RandomNumberGenerator }))
);
const TeamGenerator = lazy(() =>
  import('./TeamGenerator').then((m) => ({ default: m.TeamGenerator }))
);
const ScoreboardTool = lazy(() =>
  import('./ScoreboardTool').then((m) => ({ default: m.ScoreboardTool }))
);
const PasswordGenerator = lazy(() =>
  import('./PasswordGenerator').then((m) => ({ default: m.PasswordGenerator }))
);
const TextToSpeech = lazy(() =>
  import('./TextToSpeech').then((m) => ({ default: m.TextToSpeech }))
);
const ProtractorTool = lazy(() =>
  import('./ProtractorTool').then((m) => ({ default: m.ProtractorTool }))
);
const ScreenTools = lazy(() =>
  import('./ScreenTools').then((m) => ({ default: m.ScreenTools }))
);
const RegexTester = lazy(() =>
  import('./RegexTester').then((m) => ({ default: m.RegexTester }))
);
const TextCompare = lazy(() =>
  import('./TextCompare').then((m) => ({ default: m.TextCompare }))
);
const CaseConverter = lazy(() =>
  import('./CaseConverter').then((m) => ({ default: m.CaseConverter }))
);
const WeightConverter = lazy(() =>
  import('./WeightConverter').then((m) => ({ default: m.WeightConverter }))
);
const TemperatureConverter = lazy(() =>
  import('./TemperatureConverter').then((m) => ({ default: m.TemperatureConverter }))
);
const BmiCalculator = lazy(() =>
  import('./BmiCalculator').then((m) => ({ default: m.BmiCalculator }))
);
const CompoundInterestCalculator = lazy(() =>
  import('./CompoundInterestCalculator').then((m) => ({ default: m.CompoundInterestCalculator }))
);
const ImageCropper = lazy(() =>
  import('./ImageCropper').then((m) => ({ default: m.ImageCropper }))
);
const MetronomeTool = lazy(() =>
  import('./MetronomeTool').then((m) => ({ default: m.MetronomeTool }))
);
const ColorPickerTool = lazy(() =>
  import('./ColorPickerTool').then((m) => ({ default: m.ColorPickerTool }))
);
const Base64UrlEncoder = lazy(() =>
  import('./Base64UrlEncoder').then((m) => ({ default: m.Base64UrlEncoder }))
);
const PaintCalculator = lazy(() =>
  import('./PaintCalculator').then((m) => ({ default: m.PaintCalculator }))
);

function ToolLoadingSkeleton() {
  return (
    <div className="space-y-4 animate-pulse" aria-busy="true" aria-label="Loading tool">
      <div className="h-12 w-full rounded-xl bg-slate-200" />
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="h-24 rounded-xl bg-slate-200" />
        <div className="h-24 rounded-xl bg-slate-200" />
      </div>
    </div>
  );
}

export function ToolRenderer({
  toolId,
  resetKey,
  onShareParamsChange,
}: {
  toolId: string;
  resetKey: number;
  onShareParamsChange: (params: string) => void;
}) {
  const renderTool = () => {
    switch (toolId) {
      case 'percentage-calculator':
        return <PercentageCalculator key={resetKey} resetKey={resetKey} onShareParamsChange={onShareParamsChange} />;
      case 'age-calculator':
        return <AgeCalculator key={resetKey} />;
      case 'gst-calculator':
        return <GstCalculator key={resetKey} />;
      case 'emi-calculator':
        return <EmiCalculator key={resetKey} />;
      case 'discount-calculator':
        return <DiscountCalculator key={resetKey} />;
      case 'length-converter':
        return <LengthConverter key={resetKey} />;
      case 'feet-to-cm':
        return <FeetToCmConverter key={resetKey} />;
      case 'height-converter':
        return <HeightConverter key={resetKey} />;
      case 'online-ruler-cm':
        return <OnlineRuler key={resetKey} unit="cm" />;
      case 'online-ruler-inches':
        return <OnlineRuler key={resetKey} unit="in" />;
      case 'gaj-to-square-feet':
        return <LandAreaConverter key={resetKey} direction="gaj-to-sqft" />;
      case 'square-feet-to-gaj':
        return <LandAreaConverter key={resetKey} direction="sqft-to-gaj" />;
      case 'image-compressor':
        return <ImageCompressor key={resetKey} />;
      case 'image-resizer':
        return <ImageResizer key={resetKey} />;
      case 'photo-size-reducer-kb':
        return <PhotoSizeReducerKb key={resetKey} />;
      case 'jpg-to-pdf':
        return <JpgToPdf key={resetKey} />;
      case 'pdf-compressor':
        return <PdfCompressor key={resetKey} />;
      case 'pdf-merger':
        return <PdfMerger key={resetKey} />;
      case 'pdf-splitter':
        return <PdfSplitter key={resetKey} />;
      case 'word-counter':
        return <WordCounter key={resetKey} />;
      case 'json-formatter':
        return <JsonFormatter key={resetKey} />;
      case 'wheel':
        return <SpinWheel key={resetKey} onShareParamsChange={onShareParamsChange} />;
      case 'dice':
        return <DiceRoller key={resetKey} />;
      case 'coin':
        return <CoinFlip key={resetKey} />;
      case 'counter':
        return <TallyCounter key={resetKey} />;
      case 'pomodoro':
        return <PomodoroTimer key={resetKey} />;
      case 'stopwatch':
        return <StopwatchTool key={resetKey} />;
      case 'flip-clock':
        return <FlipClock key={resetKey} />;
      case 'symbols':
        return <SymbolPicker key={resetKey} />;
      case 'font-generator':
        return <FontGenerator key={resetKey} />;
      case 'whiteboard':
        return <WhiteboardTool key={resetKey} />;
      case 'qr-code-generator':
        return <QrCodeGenerator key={resetKey} />;
      case 'led-banner':
        return <LedBanner key={resetKey} onShareParamsChange={onShareParamsChange} />;
      case 'analog-clock':
        return <AnalogClock key={resetKey} />;
      case 'digital-clock':
        return <DigitalStandbyClock key={resetKey} />;
      case 'countdown-timer':
        return <CountdownTimer key={resetKey} />;
      case 'time-zone-converter':
        return <TimeZoneConverter key={resetKey} />;
      case 'random-number':
        return <RandomNumberGenerator key={resetKey} />;
      case 'team-generator':
        return <TeamGenerator key={resetKey} onShareParamsChange={onShareParamsChange} />;
      case 'scoreboard':
        return <ScoreboardTool key={resetKey} onShareParamsChange={onShareParamsChange} />;
      case 'password-generator':
        return <PasswordGenerator key={resetKey} />;
      case 'text-to-speech':
        return <TextToSpeech key={resetKey} />;
      case 'protractor':
        return <ProtractorTool key={resetKey} />;
      case 'screen-tools':
        return <ScreenTools key={resetKey} />;
      case 'regex-tester':
        return <RegexTester key={resetKey} />;
      case 'text-compare':
        return <TextCompare key={resetKey} />;
      case 'case-converter':
        return <CaseConverter key={resetKey} />;
      case 'weight-converter':
        return <WeightConverter key={resetKey} />;
      case 'temperature-converter':
        return <TemperatureConverter key={resetKey} />;
      case 'bmi-calculator':
        return <BmiCalculator key={resetKey} />;
      case 'compound-interest-calculator':
        return <CompoundInterestCalculator key={resetKey} />;
      case 'image-cropper':
        return <ImageCropper key={resetKey} />;
      case 'metronome':
        return <MetronomeTool key={resetKey} />;
      case 'color-picker':
        return <ColorPickerTool key={resetKey} />;
      case 'base64-url-encoder':
        return <Base64UrlEncoder key={resetKey} />;
      case 'paint-calculator':
        return <PaintCalculator key={resetKey} />;
      default:
        return null;
    }
  };

  return <Suspense fallback={<ToolLoadingSkeleton />}>{renderTool()}</Suspense>;
}
