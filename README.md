# CaptionCraft Studio

A professional-grade video captioning platform that transforms your videos with AI-powered captions. Built with cutting-edge technologies including Next.js 15, Remotion, and OpenAI Whisper API, CaptionCraft Studio delivers studio-quality caption generation with native Hinglish support and multiple professional styles.

## � What is CaptionCraft Studio?

CaptionCraft Studio is a next-generation video captioning platform designed for content creators, educators, and businesses who demand professional-quality captions. Whether you're creating YouTube content, educational materials, or marketing videos, our platform delivers pixel-perfect captions with industry-leading accuracy.

### Why Choose CaptionCraft Studio?
- **Professional Quality**: Studio-grade caption rendering with precise timing
- **AI-Powered Accuracy**: OpenAI Whisper integration for exceptional transcription quality
- **Multilingual Excellence**: Native Hinglish support with proper typography
- **Instant Preview**: Real-time caption preview with live editing capabilities
- **Export Ready**: Professional MP4 exports with embedded captions

## 🚀 Project Flow & Architecture

### Application Workflow
```mermaid
graph TD
    A[Upload Video] --> B[Audio Extraction]
    B --> C[AI Transcription]
    C --> D[Caption Generation]
    D --> E[Style Selection]
    E --> F[Real-time Preview]
    F --> G[Professional Export]
    
    B --> B1[FFmpeg Processing]
    C --> C1[OpenAI Whisper API]
    D --> D1[Timestamp Alignment]
    E --> E1[YouTube/News/Karaoke]
    F --> F1[Remotion Player]
    G --> G1[MP4 with Embedded Captions]
```

### Technical Flow
1. **Video Processing Pipeline**
   - Client-side video validation and metadata extraction
   - FFmpeg WebAssembly for audio extraction
   - Optimized audio preprocessing for Whisper API

2. **AI Caption Generation**
   - OpenAI Whisper API integration with custom parameters
   - Automatic language detection with Hinglish support
   - Precise timestamp generation for word-level accuracy

3. **Real-time Rendering**
   - Remotion-powered video composition
   - Live caption preview with style switching
   - Frame-perfect synchronization

4. **Professional Export**
   - Server-side video rendering with embedded captions
   - Progress tracking with real-time updates
   - Optimized output for web and broadcast standards

## ✨ Core Features

### Professional Caption Generation
- **AI-Powered Transcription**: Industry-leading OpenAI Whisper API for accurate speech-to-text with precise timestamps
- **Hinglish Excellence**: Native support for Hindi-English mixed content with professional typography using Noto Sans fonts
- **Multi-Language Support**: Automatic language detection with support for 50+ languages
- **Word-Level Timing**: Precise word-by-word synchronization for professional karaoke-style captions

### Professional Caption Styles
- **YouTube Professional**: Bottom-centered captions with customizable backgrounds and professional typography
- **News Broadcast**: Top-banner ticker style perfect for breaking news and announcements
- **Karaoke Highlight**: Word-by-word highlighting with smooth transitions and custom colors
- **Custom Styling**: Extensible architecture for creating custom caption styles

### Production-Ready Features
- **Real-Time Preview**: Live video preview with caption overlay using Remotion Player technology
- **Professional Export**: High-quality MP4 export with embedded captions at original resolution
- **Drag & Drop Interface**: Intuitive file upload with comprehensive validation and progress tracking
- **Responsive Design**: Optimized for desktop and mobile workflows
- **Error Recovery**: Comprehensive error handling with user-friendly feedback

## 🚀 Quick Start Guide

### Prerequisites
- **Node.js 18+** with npm or yarn
- **OpenAI API Key** with Whisper API access
- **Modern Browser** with WebAssembly support

### One-Minute Setup

1. **Clone CaptionCraft Studio**:
```bash
git clone <repository-url>
cd captioncraft-studio
npm install
```

2. **Configure Environment**:
```bash
cp .env.example .env.local
```

Add your OpenAI API key to `.env.local`:
```env
OPENAI_API_KEY=sk-your-openai-api-key-here
```

3. **Launch Development Server**:
```bash
npm run dev
```

🎉 **Ready!** Visit [http://localhost:3000](http://localhost:3000) to start creating professional captions.

## � Step-by-Step Usage

### Step 1: Upload Your Video 📹
- **Drag & Drop**: Simply drag your video file into the upload area
- **Supported Formats**: MP4, AVI, MOV, WebM (up to 100MB)
- **Automatic Processing**: Video metadata extracted instantly
- **Validation**: Real-time file validation with helpful error messages

### Step 2: AI Caption Generation 🤖
- **Language Selection**: Auto-detect or manually choose your language
- **AI Processing**: Click "Generate Captions" to start transcription
- **Progress Tracking**: Real-time progress updates during processing
- **Quality Assurance**: Whisper API ensures industry-leading accuracy

### Step 3: Choose Your Style 🎨
- **YouTube Professional**: Clean, readable captions perfect for content creators
- **News Broadcast**: Eye-catching top banners for announcements and news
- **Karaoke Highlight**: Word-by-word highlighting for sing-alongs and education
- **Live Preview**: See changes instantly as you switch between styles

### Step 4: Preview & Perfect 👀
- **Real-Time Preview**: Watch your video with captions using our advanced player
- **Precise Controls**: Seek, pause, and adjust playback speed
- **Caption Timing**: Verify perfect synchronization between audio and text
- **Final Review**: Make sure everything looks perfect before export

### Step 5: Professional Export 🎬
- **High-Quality Rendering**: Export at original video resolution
- **Embedded Captions**: Captions permanently embedded in the video file
- **Progress Tracking**: Real-time export progress with estimated completion time
- **Download Ready**: Professional MP4 file ready for upload anywhere

## 🏗️ Technical Architecture

### Modern Tech Stack
```
Frontend Stack
├── Next.js 15          # React framework with App Router
├── React 19           # Latest React with concurrent features
├── TypeScript 5       # Type-safe development
├── Tailwind CSS 4     # Modern utility-first styling
└── Lucide React       # Beautiful icons

Video Processing
├── Remotion 4         # Programmatic video generation
├── FFmpeg WASM        # Client-side audio extraction
├── HTML5 Video API    # Native video controls
└── WebAssembly        # High-performance processing

AI & Backend
├── OpenAI Whisper     # State-of-the-art speech recognition
├── Next.js API Routes # Serverless backend functions
├── Formidable         # File upload handling
└── UUID               # Unique job identification
```

### Project Structure
```
captioncraft-studio/
├── src/
│   ├── app/                    # Next.js 15 App Router
│   │   ├── api/               # Backend API endpoints
│   │   │   ├── generate-captions/  # Whisper integration
│   │   │   ├── export-video/       # Video export handler
│   │   │   └── export-status/      # Export progress API
│   │   ├── globals.css        # Global styles
│   │   ├── layout.tsx         # Root layout component
│   │   └── page.tsx           # Main application page
│   │
│   ├── components/            # Reusable React components
│   │   ├── VideoUploader.tsx  # Drag & drop file upload
│   │   ├── CaptionGenerator.tsx # AI caption generation UI
│   │   ├── StyleSelector.tsx  # Caption style picker
│   │   ├── VideoPreview.tsx   # Real-time video preview
│   │   └── ExportButton.tsx   # Export functionality
│   │
│   ├── remotion/             # Video composition engine
│   │   ├── CaptionComposition.tsx # Main video renderer
│   │   ├── YouTubeCaptions.tsx    # YouTube-style renderer
│   │   ├── NewsCaptions.tsx       # News-style renderer
│   │   └── KaraokeCaptions.tsx    # Karaoke-style renderer
│   │
│   ├── lib/                  # Core utilities and APIs
│   │   ├── videoUtils.ts     # Video processing utilities
│   │   ├── audioUtils.ts     # Audio extraction and processing
│   │   ├── whisperApi.ts     # OpenAI Whisper integration
│   │   ├── fontConfig.ts     # Hinglish font configuration
│   │   └── exportJobStore.ts # Export job management
│   │
│   └── types/                # TypeScript definitions
│       └── index.ts          # Core type definitions
│
├── public/                   # Static assets
│   ├── fonts/               # Custom font files
│   └── *.svg               # Application icons
│
├── package.json             # Dependencies and scripts
├── tsconfig.json           # TypeScript configuration
├── tailwind.config.js      # Tailwind CSS configuration
└── next.config.ts          # Next.js configuration
```

### Data Flow Architecture
```
User Interface → Video Upload → Audio Extraction → AI Processing → Caption Generation → Style Application → Real-time Preview → Professional Export
     ↓              ↓              ↓               ↓                ↓                 ↓                ↓                    ↓
React Components → FFmpeg WASM → Whisper API → Caption Parser → Remotion Renderer → Live Player → Export Queue → Final MP4
```

## ⚙️ Configuration & Customization

### Environment Variables
```env
# Required Configuration
OPENAI_API_KEY=sk-your-openai-api-key-here

# Optional Performance Tuning
OPENAI_ORG_ID=your-organization-id
NEXT_PUBLIC_APP_URL=http://localhost:3000
VIDEO_MAX_SIZE_MB=100
EXPORT_TIMEOUT_MINUTES=10
WHISPER_MODEL=whisper-1
MAX_CONCURRENT_JOBS=3
```

### Advanced Customization

#### Custom Caption Styles
Create new caption styles by extending the Remotion components:

1. **Create Style Component**: Add new component in `/src/remotion/`
2. **Register Style**: Update `/src/components/StyleSelector.tsx`
3. **Add Types**: Extend types in `/src/types/index.ts`
4. **Test Integration**: Verify with different video content

#### Font Configuration
Modify Hinglish and multilingual support in `/src/lib/fontConfig.ts`:
- Add new font families
- Configure language-specific fallbacks
- Adjust font weights and styles

#### Video Processing Settings
Customize video processing in `/src/lib/videoUtils.ts`:
- Adjust export quality settings
- Modify audio extraction parameters
- Configure compression options

## 🚀 Deployment Options

### Production Deployment (Vercel - Recommended)

1. **Prepare Repository**:
```bash
git add .
git commit -m "Ready for production"
git push origin main
```

2. **Deploy to Vercel**:
- Connect your GitHub repository to Vercel
- Add environment variables in Vercel dashboard
- Deploy automatically with zero configuration

3. **Custom Domain** (Optional):
- Add your custom domain in Vercel settings
- Configure DNS records as instructed
- SSL certificates are handled automatically



### Development Workflow

#### Available Scripts
```bash
npm run dev          # Start development server with Turbopack
npm run build        # Build optimized production bundle
npm run start        # Start production server
npm run lint         # Run ESLint code analysis
npm run type-check   # TypeScript type verification
```

#### Development Best Practices
- **Hot Reload**: Turbopack provides instant updates during development
- **Type Safety**: Full TypeScript integration with strict mode enabled
- **Code Quality**: ESLint and Prettier for consistent code style
- **Component Testing**: Test components in isolation before integration

### Testing Caption Generation

#### Test Video Preparation
1. **Audio Quality**: Use clear audio with minimal background noise
2. **Language Testing**: Test English, Hindi, and Hinglish content
3. **Duration Testing**: Test short (30s), medium (5min), and long (20min) videos
4. **Accent Variety**: Test different accents and speaking speeds

#### Validation Checklist
- ✅ Caption accuracy and timing
- ✅ Font rendering for Hinglish text
- ✅ Style switching between YouTube/News/Karaoke
- ✅ Export quality and file size optimization
- ✅ Error handling for failed uploads/processing

### Performance Optimization

#### Frontend Performance
- **Code Splitting**: Automatic route-based splitting with Next.js
- **Image Optimization**: Next.js Image component with WebP support
- **Bundle Analysis**: Use `npm run build` to analyze bundle size

#### Video Processing Optimization
- **Client-Side Processing**: FFmpeg WASM reduces server load
- **Streaming Uploads**: Progressive upload for large video files
- **Caching Strategy**: Intelligent caching for repeated operations

## � API Documentation

### Core API Endpoints

#### POST `/api/generate-captions`
Generate captions from video audio using Whisper API.

**Request**:
```typescript
Content-Type: multipart/form-data
{
  audioFile: File,           // Extracted audio file
  language?: string,         // Target language (optional)
  model?: string            // Whisper model version
}
```

**Response**:
```typescript
{
  success: boolean,
  captions: Caption[],      // Array of caption objects
  processingTime: number,   // Processing duration in seconds
  wordCount: number,        // Total words transcribed
  confidence: number        // Average confidence score
}
```

#### POST `/api/export-video`
Initiate video export with embedded captions.

**Request**:
```typescript
{
  videoUrl: string,         // Temporary video URL
  captions: Caption[],      // Caption data with timestamps
  style: CaptionStyle,      // Selected caption style
  options?: ExportOptions   // Quality and format options
}
```

**Response**:
```typescript
{
  jobId: string,           // Unique export job identifier
  estimatedDuration: number, // Estimated completion time
  status: 'queued' | 'processing' | 'completed' | 'failed'
}
```

#### GET `/api/export-status/[jobId]`
Check export progress and retrieve completed video.

**Response**:
```typescript
{
  status: JobStatus,
  progress: number,        // Completion percentage (0-100)
  outputUrl?: string,      // Download URL when completed
  error?: string,          // Error message if failed
  processingTime?: number  // Total processing time
}
```

### Type Definitions

```typescript
interface Caption {
  id: string;
  text: string;
  startTime: number;      // Timestamp in seconds
  endTime: number;        // Timestamp in seconds
  confidence: number;     // Whisper confidence score
  words?: WordTimestamp[]; // Word-level timing data
}

interface WordTimestamp {
  word: string;
  start: number;
  end: number;
  confidence: number;
}

type CaptionStyle = 'youtube' | 'news' | 'karaoke';

interface ExportOptions {
  quality: 'high' | 'medium' | 'low';
  format: 'mp4' | 'webm';
  resolution?: '1080p' | '720p' | '480p';
}


### Code Style Guidelines
- Use TypeScript for all new code
- Follow React best practices and hooks patterns
- Maintain consistent naming conventions
- Add comprehensive comments for complex functions
- Write tests for new features and bug fixes

## 📄 License & Legal

### MIT License
This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for complete details.

### Third-Party Acknowledgments
- **OpenAI Whisper**: Speech recognition technology
- **Remotion**: Video generation framework
- **Next.js**: React framework foundation
- **Tailwind CSS**: Utility-first CSS framework
- **Noto Fonts**: Google's multilingual font family

### Privacy & Data Handling
- Video files are processed locally when possible
- OpenAI API calls follow their privacy guidelines
- No permanent storage of user content
- Export files are automatically cleaned up after download

