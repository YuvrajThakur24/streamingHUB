/**
 * @file mockData.ts
 * @description Comprehensive mock dataset for the StreamHub video platform.
 * Contains high-fidelity initial videos, creator channels, comments, playlists, and community posts.
 */

import { Video, Channel, Comment, CommunityPost, Playlist } from '../types';

export const MOCK_CHANNELS: Channel[] = [
  {
    id: 'ch-tech-nexus',
    name: 'Tech Nexus',
    handle: '@TechNexusOfficial',
    avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
    banner: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=1200&auto=format&fit=crop&q=80',
    description: 'Deep dives into next-generation AI architectures, fullstack engineering, distributed systems, and cutting-edge hardware reviews.',
    subscribersCount: 1840000,
    verified: true,
    joinedDate: '2021-03-15',
    links: [
      { title: 'Website', url: 'https://technexus.dev' },
      { title: 'GitHub', url: 'https://github.com' },
      { title: 'Twitter', url: 'https://twitter.com' }
    ],
    featuredVideoId: 'v-1'
  },
  {
    id: 'ch-aurora-cinema',
    name: 'Aurora Visuals',
    handle: '@AuroraVisuals',
    avatar: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=150&auto=format&fit=crop&q=80',
    banner: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=1200&auto=format&fit=crop&q=80',
    description: 'Cinematic 4K HDR short films, sound design masterclasses, and landscape visual journeys across the globe.',
    subscribersCount: 920000,
    verified: true,
    joinedDate: '2020-07-22',
    links: [
      { title: 'Portfolio', url: 'https://aurorafilms.co' },
      { title: 'Instagram', url: 'https://instagram.com' }
    ],
    featuredVideoId: 'v-2'
  },
  {
    id: 'ch-lofi-beats',
    name: 'Lofi Orbit & Chill',
    handle: '@LofiOrbit',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    banner: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=1200&auto=format&fit=crop&q=80',
    description: '24/7 relaxed study beats, synthwave radio, and cozy ambient soundscapes for deep focus and coding.',
    subscribersCount: 3450000,
    verified: true,
    joinedDate: '2019-11-04',
    links: [
      { title: 'Spotify Playlist', url: 'https://spotify.com' },
      { title: 'Discord Community', url: 'https://discord.com' }
    ],
    featuredVideoId: 'v-3'
  },
  {
    id: 'ch-game-vault',
    name: 'GameVault Pro',
    handle: '@GameVaultPro',
    avatar: 'https://images.unsplash.com/photo-1566492031773-4f4e44671857?w=150&auto=format&fit=crop&q=80',
    banner: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?w=1200&auto=format&fit=crop&q=80',
    description: 'High-speed speedruns, competitive esports analysis, game mechanics deep-dives, and Unreal Engine 5 showcase breakdown.',
    subscribersCount: 1250000,
    verified: true,
    joinedDate: '2022-01-10',
    links: [
      { title: 'Twitch', url: 'https://twitch.tv' }
    ],
    featuredVideoId: 'v-4'
  },
  {
    id: 'ch-design-craft',
    name: 'DesignCraft Studio',
    handle: '@DesignCraft',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
    banner: 'https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?w=1200&auto=format&fit=crop&q=80',
    description: 'Modern product design, micro-interactions, Figma component design systems, and design engineering tutorials.',
    subscribersCount: 680000,
    verified: true,
    joinedDate: '2021-08-19',
    links: [
      { title: 'Figma Community', url: 'https://figma.com' }
    ],
    featuredVideoId: 'v-5'
  }
];

export const MOCK_VIDEOS: Video[] = [
  {
    id: 'v-1',
    title: 'Building a Real-Time Distributed Video Engine in 2026: Architecture & Code Walkthrough',
    description: `In this deep architectural breakdown, we build an ultra low-latency video streaming system from scratch. We explore HLS chunking, WebRTC fallbacks, adaptive bitrate algorithms, and edge delivery with WebAssembly transcoding.\n\nTimestamps:\n0:00 - Introduction & System Blueprint\n1:15 - Ingestion Pipelines & Codecs\n3:40 - Adaptive HLS Segmenting\n6:20 - Real-Time Socket.io Watch Parties\n9:15 - Production Load Balancing & Deployment\n\nCode repository and diagrams are linked on our GitHub!`,
    videoUrl: 'https://storage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
    thumbnailUrl: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=800&auto=format&fit=crop&q=80',
    duration: 596,
    views: 482300,
    likes: 34200,
    dislikes: 240,
    createdAt: '2026-08-10T14:30:00Z',
    category: 'Technology',
    tags: ['Architecture', 'DistributedSystems', 'WebDev', 'TypeScript', 'Streaming'],
    channelId: 'ch-tech-nexus',
    channelName: 'Tech Nexus',
    channelAvatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
    verified: true,
    visibility: 'public',
    chapters: [
      { title: 'Introduction & System Blueprint', time: 0 },
      { title: 'Ingestion Pipelines & Codecs', time: 75 },
      { title: 'Adaptive HLS Segmenting', time: 220 },
      { title: 'Real-Time Socket.io Watch Parties', time: 380 },
      { title: 'Production Load Balancing', time: 555 }
    ],
    qualityAvailable: ['1080p', '720p', '480p', '360p', 'Auto']
  },
  {
    id: 'v-2',
    title: 'Tears of Steel: Sci-Fi Cinematic Visual Effects & Motion Graphics Masterclass [4K 60FPS]',
    description: `An exploratory journey into next-gen Blender rendering, motion-tracking VFX, and dynamic color grading. Witness how modern open-source filmmaking tools rival multi-million dollar Hollywood pipelines.\n\nGear used:\n- Blackmagic URSA Mini Pro 12K\n- Cooke Anamorphic /i Prime Lenses\n- DaVinci Resolve Studio 19\n\nDrop a comment with your favorite shot!`,
    videoUrl: 'https://storage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4',
    thumbnailUrl: 'https://images.unsplash.com/photo-1534447677768-be436bb09401?w=800&auto=format&fit=crop&q=80',
    duration: 734,
    views: 1290000,
    likes: 98500,
    dislikes: 810,
    createdAt: '2026-08-01T10:15:00Z',
    category: 'Cinematic',
    tags: ['Cinematography', 'VFX', '4K', 'FilmMaking', 'ColorGrading'],
    channelId: 'ch-aurora-cinema',
    channelName: 'Aurora Visuals',
    channelAvatar: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=150&auto=format&fit=crop&q=80',
    verified: true,
    visibility: 'public',
    chapters: [
      { title: 'Opening Sequence', time: 0 },
      { title: 'Camera Tracking & Setup', time: 140 },
      { title: 'Volumetric Lighting Breakdown', time: 360 },
      { title: 'Final Color Pass', time: 590 }
    ],
    qualityAvailable: ['1080p', '720p', '480p', '360p', 'Auto']
  },
  {
    id: 'v-3',
    title: 'Cozy Rain & Night City Drive - Lo-Fi Beats to Relax / Study / Code to [Endless Chill]',
    description: `Relaxing beats recorded with vintage tape saturation, rhodes chords, and gentle rain ambiance. Perfect companion for deep coding sessions, late night reading, or unwinding after a long work day.\n\nTracklist:\n0:00 - Midnight Neon Breeze\n3:20 - Rain on the Rooftop\n6:45 - Tokyo Train Afterhours\n10:12 - Cyber Solitude\n\nEnjoy the stream and subscribe for weekly mixtapes!`,
    videoUrl: 'https://storage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
    thumbnailUrl: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=800&auto=format&fit=crop&q=80',
    duration: 653,
    views: 3120000,
    likes: 215000,
    dislikes: 1200,
    createdAt: '2026-07-28T18:00:00Z',
    category: 'Music',
    tags: ['Lofi', 'Chillhop', 'CodingBeats', 'FocusMusic', 'Ambient'],
    channelId: 'ch-lofi-beats',
    channelName: 'Lofi Orbit & Chill',
    channelAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    verified: true,
    visibility: 'public',
    isLive: true,
    chapters: [
      { title: 'Midnight Neon Breeze', time: 0 },
      { title: 'Rain on the Rooftop', time: 200 },
      { title: 'Tokyo Train Afterhours', time: 405 },
      { title: 'Cyber Solitude', time: 612 }
    ],
    qualityAvailable: ['1080p', '720p', '480p', '360p', 'Auto']
  },
  {
    id: 'v-4',
    title: 'Unreal Engine 5.5 Physics & Lumen Rendering: How Next-Gen Games Are Built',
    description: `We analyze the newest breakthroughs in real-time raytracing, Nanite mesh streaming, and procedural chaos physics in modern game development.\n\nWe benchmark frame pacing, shader compilation stutters, and how developers are scaling games across hardware tiers from handhelds to extreme GPUs.\n\nSubscribe for more weekly tech and gaming engineering analyses!`,
    videoUrl: 'https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
    thumbnailUrl: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=800&auto=format&fit=crop&q=80',
    duration: 900,
    views: 742000,
    likes: 56700,
    dislikes: 410,
    createdAt: '2026-08-11T09:20:00Z',
    category: 'Gaming',
    tags: ['Gaming', 'UnrealEngine', 'RayTracing', 'NextGen', 'GameDev'],
    channelId: 'ch-game-vault',
    channelName: 'GameVault Pro',
    channelAvatar: 'https://images.unsplash.com/photo-1566492031773-4f4e44671857?w=150&auto=format&fit=crop&q=80',
    verified: true,
    visibility: 'public',
    chapters: [
      { title: 'Overview & Lumen Raytracing', time: 0 },
      { title: 'Nanite Geometry Budgets', time: 240 },
      { title: 'Physics & Sub-stepping Simulation', time: 510 },
      { title: 'Performance Profiling & Bottlenecks', time: 760 }
    ],
    qualityAvailable: ['1080p', '720p', '480p', '360p', 'Auto']
  },
  {
    id: 'v-5',
    title: '10 Micro-Interactions That Make Web Apps Feel 10x More Premium',
    description: `Transform standard web interfaces into fluid, tactile experiences. We build spring animations, magnetic cursor buttons, contextual tooltips, and fluid layout morphs using modern React & Tailwind CSS.\n\nCheck out the full interactive playground and component source codes below!`,
    videoUrl: 'https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
    thumbnailUrl: 'https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?w=800&auto=format&fit=crop&q=80',
    duration: 840,
    views: 520000,
    likes: 48900,
    dislikes: 190,
    createdAt: '2026-08-08T16:45:00Z',
    category: 'Design',
    tags: ['UIUX', 'TailwindCSS', 'MicroInteractions', 'Frontend', 'WebDesign'],
    channelId: 'ch-design-craft',
    channelName: 'DesignCraft Studio',
    channelAvatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
    verified: true,
    visibility: 'public',
    chapters: [
      { title: 'Introduction to Tactile Feedback', time: 0 },
      { title: '1. Smooth Scale & Hover Shadows', time: 110 },
      { title: '2. Morphing Button States', time: 310 },
      { title: '3. Progress Rings & Sound Cues', time: 540 },
      { title: 'Putting It All Together', time: 720 }
    ],
    qualityAvailable: ['1080p', '720p', '480p', '360p', 'Auto']
  },
  {
    id: 'v-6',
    title: 'The AI Revolution in Autonomous Robots: What humanoid machines can do today',
    description: `A comprehensive field tour exploring humanoid robotics labs in 2026. We look into end-to-end neural network visual motor policies, torque control, zero-shot locomotion, and battery energy density improvements.\n\nIncludes interviews with leading roboticists and live demonstrations.`,
    videoUrl: 'https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4',
    thumbnailUrl: 'https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=800&auto=format&fit=crop&q=80',
    duration: 610,
    views: 890000,
    likes: 62400,
    dislikes: 580,
    createdAt: '2026-08-05T11:00:00Z',
    category: 'Technology',
    tags: ['Robotics', 'ArtificialIntelligence', 'Engineering', 'FutureTech'],
    channelId: 'ch-tech-nexus',
    channelName: 'Tech Nexus',
    channelAvatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
    verified: true,
    visibility: 'public',
    qualityAvailable: ['1080p', '720p', '480p', '360p', 'Auto']
  },
  {
    id: 'v-7',
    title: 'Solo Hike Across the Swiss Alps: 10 Days in High Altitude Wilderness [4K]',
    description: `Equipped with an ultralight tent, camera gimbal, and solar charger, I embarked on a 140km journey traversing the Bernese Oberland. Cold alpine sunrises, glacier crossings, and the serene sound of mountain silence.`,
    videoUrl: 'https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyBlazes.mp4',
    thumbnailUrl: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=800&auto=format&fit=crop&q=80',
    duration: 980,
    views: 1100000,
    likes: 87500,
    dislikes: 310,
    createdAt: '2026-07-22T08:30:00Z',
    category: 'Travel',
    tags: ['Alps', 'Hiking', 'Nature', 'SoloTravel', 'Documentary'],
    channelId: 'ch-aurora-cinema',
    channelName: 'Aurora Visuals',
    channelAvatar: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=150&auto=format&fit=crop&q=80',
    verified: true,
    visibility: 'public',
    qualityAvailable: ['1080p', '720p', '480p', '360p', 'Auto']
  },
  {
    id: 'v-8',
    title: 'Mastering TypeScript 5.8: Advanced Generics, Satisfies, and Type Metaprogramming',
    description: `Step up from standard typing to rock-solid type wizardry. We cover template literal types, recursive conditional type helpers, nominal branding, and strict type-safe schemas without runtime overhead.`,
    videoUrl: 'https://storage.googleapis.com/gtv-videos-bucket/sample/WeAreGoingOnBullrun.mp4',
    thumbnailUrl: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=800&auto=format&fit=crop&q=80',
    duration: 760,
    views: 340000,
    likes: 29800,
    dislikes: 120,
    createdAt: '2026-08-12T13:00:00Z',
    category: 'Education',
    tags: ['TypeScript', 'Programming', 'WebDevelopment', 'Tutorial'],
    channelId: 'ch-tech-nexus',
    channelName: 'Tech Nexus',
    channelAvatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
    verified: true,
    visibility: 'public',
    qualityAvailable: ['1080p', '720p', '480p', '360p', 'Auto']
  }
];

export const MOCK_COMMENTS: Record<string, Comment[]> = {
  'v-1': [
    {
      id: 'c-101',
      videoId: 'v-1',
      userId: 'u-sam-dev',
      userName: 'Samantha Lin',
      userAvatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=100&auto=format&fit=crop&q=80',
      content: 'The explanation at 3:40 regarding HLS chunk boundary alignments solved an issue we had been debugging for weeks in our streaming cluster. Phenomenal breakdown!',
      createdAt: '2026-08-10T16:20:00Z',
      likes: 342,
      isPinned: true,
      isHeartedByCreator: true,
      replies: [
        {
          id: 'c-101-r1',
          videoId: 'v-1',
          userId: 'ch-tech-nexus',
          userName: 'Tech Nexus',
          userAvatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
          content: 'Glad it helped Samantha! Setting the keyframe GOP interval to exactly match the chunk slice duration is the secret sauce. 🚀',
          createdAt: '2026-08-10T17:05:00Z',
          likes: 95
        }
      ]
    },
    {
      id: 'c-102',
      videoId: 'v-1',
      userId: 'u-alex-m',
      userName: 'Alex Mercer',
      userAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&auto=format&fit=crop&q=80',
      content: 'Any plans to do a follow-up video testing this under a 50,000 concurrent viewer synthetic load benchmark?',
      createdAt: '2026-08-11T02:14:00Z',
      likes: 88,
      replies: []
    },
    {
      id: 'c-103',
      videoId: 'v-1',
      userId: 'u-elena-r',
      userName: 'Elena Rostova',
      userAvatar: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=100&auto=format&fit=crop&q=80',
      content: 'The visual diagrams were crisp and easy to understand. Best video on the platform this month!',
      createdAt: '2026-08-11T08:45:00Z',
      likes: 41,
      replies: []
    }
  ],
  'v-2': [
    {
      id: 'c-201',
      videoId: 'v-2',
      userId: 'u-marcus-k',
      userName: 'Marcus Vance',
      userAvatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&auto=format&fit=crop&q=80',
      content: 'That volumetric fog lighting at 6:00 gave me absolute goosebumps. Cinematic perfection.',
      createdAt: '2026-08-02T12:10:00Z',
      likes: 512,
      isHeartedByCreator: true
    }
  ]
};

export const MOCK_COMMUNITY_POSTS: CommunityPost[] = [
  {
    id: 'post-1',
    channelId: 'ch-tech-nexus',
    channelName: 'Tech Nexus',
    channelAvatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
    content: 'We are prepping our next multi-part deep dive! Which topic would you like us to cover first in our upcoming livestream series?',
    poll: {
      question: 'Next Deep Dive Architecture Topic:',
      options: [
        { id: 'opt-1', text: 'Distributed Vector DBs & Graph RAG', votes: 4200 },
        { id: 'opt-2', text: 'Zero-Knowledge Cryptography in Web3', votes: 1850 },
        { id: 'opt-3', text: 'Writing a Custom JIT Compiler in Rust', votes: 5900 },
        { id: 'opt-4', text: 'WebAssembly Edge Micro-VMs', votes: 2300 }
      ],
      totalVotes: 14250
    },
    createdAt: '2026-08-12T10:00:00Z',
    likes: 1890,
    commentsCount: 248
  },
  {
    id: 'post-2',
    channelId: 'ch-aurora-cinema',
    channelName: 'Aurora Visuals',
    channelAvatar: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=150&auto=format&fit=crop&q=80',
    content: 'Behind the scenes from our 4K shoot in the Swiss Alps! The weather shifted from sunny 18°C to an intense snow blizzard within 45 minutes.',
    imageUrl: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=1000&auto=format&fit=crop&q=80',
    createdAt: '2026-08-09T15:30:00Z',
    likes: 4200,
    commentsCount: 312
  }
];

export const MOCK_PLAYLISTS: Playlist[] = [
  {
    id: 'pl-1',
    title: 'Fullstack Streaming Architecture Masterclass',
    description: 'Everything you need to know about video codecs, HLS, WebSockets, and distributed ingestion.',
    thumbnailUrl: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=800&auto=format&fit=crop&q=80',
    videoIds: ['v-1', 'v-8', 'v-5'],
    userId: 'ch-tech-nexus',
    isPublic: true,
    createdAt: '2026-08-01T00:00:00Z',
    updatedAt: '2026-08-12T00:00:00Z'
  },
  {
    id: 'pl-2',
    title: 'Ultimate 4K Cinematic & Visuals',
    description: 'High dynamic range visual masterpieces and sound design inspiration.',
    thumbnailUrl: 'https://images.unsplash.com/photo-1534447677768-be436bb09401?w=800&auto=format&fit=crop&q=80',
    videoIds: ['v-2', 'v-7'],
    userId: 'ch-aurora-cinema',
    isPublic: true,
    createdAt: '2026-07-15T00:00:00Z',
    updatedAt: '2026-08-05T00:00:00Z'
  }
];
