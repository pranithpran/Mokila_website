import { WardMember, Sarpanch, Post, DailyPost, GalleryItem, ForumMessage, UserRequest, ApprovedUser, VillageStats, HeroContent, SiteConfig, VideoItem } from './types';

// Local storage keys
const STORAGE_KEYS = {
  posts: 'posts',
  sarpanchs: 'sarpanchs',
  dailyPosts: 'dailyPosts',
  gallery: 'gallery',
  forum: 'forum',
  userRequests: 'userRequests',
  approvedUsers: 'approvedUsers',
  wardMembers: 'wardMembers',
  videos: 'videos',
  villageStats: 'villageStats',
  heroContent: 'heroContent',
  siteConfig: 'siteConfig'
};

// Generic local storage functions
const getFromStorage = <T>(key: string): T[] => {
  try {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error(`Error getting from localStorage ${key}:`, error);
    return [];
  }
};

const saveToStorage = <T>(key: string, data: T[]) => {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (error) {
    console.error(`Error saving to localStorage ${key}:`, error);
  }
};

const addToStorage = <T extends { id: string }>(key: string, item: T): string => {
  const items = getFromStorage<T>(key);
  items.push(item);
  saveToStorage(key, items);
  return item.id;
};

const updateInStorage = <T extends { id: string }>(key: string, id: string, updates: Partial<T>) => {
  const items = getFromStorage<T>(key);
  const index = items.findIndex(item => item.id === id);
  if (index !== -1) {
    items[index] = { ...items[index], ...updates };
    saveToStorage(key, items);
  }
};

const deleteFromStorage = <T extends { id: string }>(key: string, id: string) => {
  const items = getFromStorage<T>(key);
  const filtered = items.filter(item => item.id !== id);
  saveToStorage(key, filtered);
};

// Image upload function (returns base64)
export const uploadImage = async (base64Data: string, fileName: string): Promise<string> => {
  // Always return base64 for local storage
  return base64Data;
};

// Video upload function (stores in IndexedDB)
export const uploadVideo = async (file: File): Promise<string> => {
  // Store in IndexedDB for persistence
  const videoId = `video_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  await storeVideoBlob(videoId, file, { originalName: file.name, size: file.size, type: file.type });

  // Return a special URL that we can resolve later
  return `indexeddb://${videoId}`;
};

// Function to resolve video URLs
export const resolveVideoUrl = async (url: string): Promise<string> => {
  console.log('Resolving video URL:', url);
  if (url.startsWith('indexeddb://')) {
    const videoId = url.replace('indexeddb://', '');
    console.log('Fetching from IndexedDB:', videoId);
    const stored = await getVideoBlob(videoId);
    if (stored) {
      const blob = stored.blob;
      console.log('Blob details:', {
        size: blob.size,
        type: blob.type,
        isFile: blob instanceof File,
        isBlob: blob instanceof Blob
      });

      if (blob.size === 0) {
        console.error('Blob is empty!');
        throw new Error('Video blob is empty');
      }

      const objectUrl = URL.createObjectURL(blob);
      console.log('Created object URL:', objectUrl, 'from blob of size:', blob.size);
      return objectUrl;
    }
    console.error('Video not found in IndexedDB');
    throw new Error('Video not found in local storage');
  }
  console.log('Returning URL as-is:', url);
  return url;
};

// IndexedDB functions for videos
const openVideoDB = (): Promise<IDBDatabase> => {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('VideoDB', 1);
    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result;
      if (!db.objectStoreNames.contains('videos')) {
        db.createObjectStore('videos');
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
};

const storeVideoBlob = async (id: string, blob: Blob, metadata: any) => {
  const db = await openVideoDB();
  const transaction = db.transaction(['videos'], 'readwrite');
  const store = transaction.objectStore('videos');
  await new Promise<void>((resolve, reject) => {
    const request = store.put({ blob, metadata }, id);
    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
};

const getVideoBlob = async (id: string): Promise<{ blob: Blob; metadata: any } | null> => {
  const db = await openVideoDB();
  const transaction = db.transaction(['videos'], 'readonly');
  const store = transaction.objectStore('videos');
  return new Promise((resolve, reject) => {
    const request = store.get(id);
    request.onsuccess = () => {
      if (request.result) {
        console.log('Retrieved blob from IndexedDB:', {
          id,
          blobSize: request.result.blob.size,
          blobType: request.result.blob.type,
          metadata: request.result.metadata
        });
        resolve(request.result);
      } else {
        console.log('No blob found in IndexedDB for id:', id);
        resolve(null);
      }
    };
    request.onerror = () => reject(request.error);
  });
};

// Posts functions
export const savePost = async (post: Post) => {
  return addToStorage(STORAGE_KEYS.posts, post);
};

export const getPosts = async (): Promise<Post[]> => {
  return getFromStorage<Post>(STORAGE_KEYS.posts);
};

export const updatePost = async (id: string, post: Partial<Post>) => {
  updateInStorage<Post>(STORAGE_KEYS.posts, id, post);
};

export const deletePost = async (id: string) => {
  deleteFromStorage<Post>(STORAGE_KEYS.posts, id);
};

// Sarpanchs functions
export const saveSarpanch = async (sarpanch: Sarpanch) => {
  return addToStorage(STORAGE_KEYS.sarpanchs, sarpanch);
};

export const getSarpanchs = async (): Promise<Sarpanch[]> => {
  return getFromStorage<Sarpanch>(STORAGE_KEYS.sarpanchs);
};

export const updateSarpanch = async (id: string, sarpanch: Partial<Sarpanch>) => {
  updateInStorage<Sarpanch>(STORAGE_KEYS.sarpanchs, id, sarpanch);
};

export const deleteSarpanch = async (id: string) => {
  deleteFromStorage<Sarpanch>(STORAGE_KEYS.sarpanchs, id);
};

// Daily Posts functions
export const saveDailyPost = async (post: DailyPost) => {
  return addToStorage(STORAGE_KEYS.dailyPosts, post);
};

export const getDailyPosts = async (): Promise<DailyPost[]> => {
  return getFromStorage<DailyPost>(STORAGE_KEYS.dailyPosts);
};

export const updateDailyPost = async (id: string, post: Partial<DailyPost>) => {
  updateInStorage<DailyPost>(STORAGE_KEYS.dailyPosts, id, post);
};

export const deleteDailyPost = async (id: string) => {
  deleteFromStorage<DailyPost>(STORAGE_KEYS.dailyPosts, id);
};

// Gallery functions
export const saveGalleryItem = async (item: GalleryItem) => {
  return addToStorage(STORAGE_KEYS.gallery, item);
};

export const getGallery = async (): Promise<GalleryItem[]> => {
  return getFromStorage<GalleryItem>(STORAGE_KEYS.gallery);
};

export const deleteGalleryItem = async (id: string) => {
  deleteFromStorage<GalleryItem>(STORAGE_KEYS.gallery, id);
};

// Forum functions
export const saveForumMessage = async (message: ForumMessage) => {
  return addToStorage(STORAGE_KEYS.forum, message);
};

export const getForumMessages = async (): Promise<ForumMessage[]> => {
  return getFromStorage<ForumMessage>(STORAGE_KEYS.forum);
};

export const updateForumMessage = async (id: string, message: Partial<ForumMessage>) => {
  updateInStorage<ForumMessage>(STORAGE_KEYS.forum, id, message);
};

// User Requests functions
export const saveUserRequest = async (request: UserRequest) => {
  return addToStorage(STORAGE_KEYS.userRequests, request);
};

export const getUserRequests = async (): Promise<UserRequest[]> => {
  return getFromStorage<UserRequest>(STORAGE_KEYS.userRequests);
};

export const updateUserRequest = async (id: string, request: Partial<UserRequest>) => {
  updateInStorage<UserRequest>(STORAGE_KEYS.userRequests, id, request);
};

// Approved Users functions
export const saveApprovedUser = async (user: ApprovedUser) => {
  return addToStorage(STORAGE_KEYS.approvedUsers, user);
};

export const getApprovedUsers = async (): Promise<ApprovedUser[]> => {
  return getFromStorage<ApprovedUser>(STORAGE_KEYS.approvedUsers);
};

export const deleteApprovedUser = async (id: string) => {
  deleteFromStorage<ApprovedUser>(STORAGE_KEYS.approvedUsers, id);
};

// Ward Members functions
export const saveWardMember = async (member: WardMember) => {
  return addToStorage(STORAGE_KEYS.wardMembers, member);
};

export const getWardMembers = async (): Promise<WardMember[]> => {
  return getFromStorage<WardMember>(STORAGE_KEYS.wardMembers);
};

export const deleteWardMember = async (id: string) => {
  deleteFromStorage<WardMember>(STORAGE_KEYS.wardMembers, id);
};

// Videos functions
export const saveVideo = async (video: VideoItem) => {
  return addToStorage(STORAGE_KEYS.videos, video);
};

export const getVideos = async (): Promise<VideoItem[]> => {
  return getFromStorage<VideoItem>(STORAGE_KEYS.videos);
};

export const deleteVideo = async (id: string) => {
  deleteFromStorage<VideoItem>(STORAGE_KEYS.videos, id);
  // Also delete from IndexedDB
  try {
    const db = await openVideoDB();
    const transaction = db.transaction(['videos'], 'readwrite');
    const store = transaction.objectStore('videos');
    await new Promise<void>((resolve, reject) => {
      const request = store.delete(id);
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  } catch (error) {
    console.error('Error deleting video from IndexedDB:', error);
  }
};

// Village Stats functions
export const saveVillageStats = async (stats: VillageStats) => {
  saveToStorage(STORAGE_KEYS.villageStats, [stats]);
};

export const getVillageStats = async (): Promise<VillageStats | null> => {
  const stats = getFromStorage<VillageStats>(STORAGE_KEYS.villageStats);
  return stats.length > 0 ? stats[0] : null;
};

// Hero Content functions
export const saveHeroContent = async (content: HeroContent) => {
  saveToStorage(STORAGE_KEYS.heroContent, [content]);
};

export const getHeroContent = async (): Promise<HeroContent | null> => {
  const content = getFromStorage<HeroContent>(STORAGE_KEYS.heroContent);
  return content.length > 0 ? content[0] : null;
};

// Site Config functions
export const saveSiteConfig = async (config: SiteConfig) => {
  saveToStorage(STORAGE_KEYS.siteConfig, [config]);
};

export const getSiteConfig = async (): Promise<SiteConfig | null> => {
  const config = getFromStorage<SiteConfig>(STORAGE_KEYS.siteConfig);
  return config.length > 0 ? config[0] : null;
};

// Always return false for Firebase configured
export const isFirebaseConfigured = false;