import { WardMember, Sarpanch, Post, DailyPost, GalleryItem, ForumMessage, UserRequest, ApprovedUser, VillageStats, HeroContent, SiteConfig, VideoItem } from './types';

const API_BASE = '/api';

// Generic API functions
const apiCall = async (endpoint: string, options?: RequestInit) => {
  const response = await fetch(`${API_BASE}${endpoint}`, {
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers,
    },
    ...options,
  });
  if (!response.ok) {
    throw new Error(`API call failed: ${response.statusText}`);
  }
  return response.json();
};

// Image upload function
export const uploadImage = async (base64Data: string, fileName: string): Promise<string> => {
  // For now, return base64, but could upload to server
  return base64Data;
};

// Video upload function
export const uploadVideo = async (file: File): Promise<string> => {
  const formData = new FormData();
  formData.append('file', file);

  const response = await fetch(`${API_BASE}/upload`, {
    method: 'POST',
    body: formData,
  });

  if (!response.ok) {
    throw new Error('Upload failed');
  }

  const result = await response.json();
  return result.url;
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
  const result = await apiCall('/posts', {
    method: 'POST',
    body: JSON.stringify(post),
  });
  return result.id;
};

export const getPosts = async (): Promise<Post[]> => {
  return await apiCall('/posts');
};

export const updatePost = async (id: string, post: Partial<Post>) => {
  await apiCall(`/posts/${id}`, {
    method: 'PUT',
    body: JSON.stringify(post),
  });
};

export const deletePost = async (id: string) => {
  await apiCall(`/posts/${id}`, {
    method: 'DELETE',
  });
};

// Sarpanchs functions
export const saveSarpanch = async (sarpanch: Sarpanch) => {
  const result = await apiCall('/sarpanchs', {
    method: 'POST',
    body: JSON.stringify(sarpanch),
  });
  return result.id;
};

export const getSarpanchs = async (): Promise<Sarpanch[]> => {
  return await apiCall('/sarpanchs');
};

export const updateSarpanch = async (id: string, sarpanch: Partial<Sarpanch>) => {
  await apiCall(`/sarpanchs/${id}`, {
    method: 'PUT',
    body: JSON.stringify(sarpanch),
  });
};

export const deleteSarpanch = async (id: string) => {
  await apiCall(`/sarpanchs/${id}`, {
    method: 'DELETE',
  });
};

// Daily Posts functions
export const saveDailyPost = async (post: DailyPost) => {
  const result = await apiCall('/daily-posts', {
    method: 'POST',
    body: JSON.stringify(post),
  });
  return result.id;
};

export const getDailyPosts = async (): Promise<DailyPost[]> => {
  return await apiCall('/daily-posts');
};

export const updateDailyPost = async (id: string, post: Partial<DailyPost>) => {
  await apiCall(`/daily-posts/${id}`, {
    method: 'PUT',
    body: JSON.stringify(post),
  });
};

export const deleteDailyPost = async (id: string) => {
  await apiCall(`/daily-posts/${id}`, {
    method: 'DELETE',
  });
};

// Gallery functions
export const saveGalleryItem = async (item: GalleryItem) => {
  const result = await apiCall('/gallery', {
    method: 'POST',
    body: JSON.stringify(item),
  });
  return result.id;
};

export const getGallery = async (): Promise<GalleryItem[]> => {
  return await apiCall('/gallery');
};

export const deleteGalleryItem = async (id: string) => {
  await apiCall(`/gallery/${id}`, {
    method: 'DELETE',
  });
};

// Forum functions
export const saveForumMessage = async (message: ForumMessage) => {
  const result = await apiCall('/forum', {
    method: 'POST',
    body: JSON.stringify(message),
  });
  return result.id;
};

export const getForumMessages = async (): Promise<ForumMessage[]> => {
  return await apiCall('/forum');
};

export const updateForumMessage = async (id: string, message: Partial<ForumMessage>) => {
  await apiCall(`/forum/${id}`, {
    method: 'PUT',
    body: JSON.stringify(message),
  });
};

// User Requests functions
export const saveUserRequest = async (request: UserRequest) => {
  const result = await apiCall('/user-requests', {
    method: 'POST',
    body: JSON.stringify(request),
  });
  return result.id;
};

export const getUserRequests = async (): Promise<UserRequest[]> => {
  return await apiCall('/user-requests');
};

export const updateUserRequest = async (id: string, request: Partial<UserRequest>) => {
  await apiCall(`/user-requests/${id}`, {
    method: 'PUT',
    body: JSON.stringify(request),
  });
};

// Approved Users functions
export const saveApprovedUser = async (user: ApprovedUser) => {
  const result = await apiCall('/approved-users', {
    method: 'POST',
    body: JSON.stringify(user),
  });
  return result.id;
};

export const getApprovedUsers = async (): Promise<ApprovedUser[]> => {
  return await apiCall('/approved-users');
};

export const deleteApprovedUser = async (id: string) => {
  await apiCall(`/approved-users/${id}`, {
    method: 'DELETE',
  });
};

// Ward Members functions
export const saveWardMember = async (member: WardMember) => {
  const result = await apiCall('/ward-members', {
    method: 'POST',
    body: JSON.stringify(member),
  });
  return result.id;
};

export const getWardMembers = async (): Promise<WardMember[]> => {
  return await apiCall('/ward-members');
};

export const deleteWardMember = async (id: string) => {
  await apiCall(`/ward-members/${id}`, {
    method: 'DELETE',
  });
};

// Videos functions
export const saveVideo = async (video: VideoItem) => {
  const result = await apiCall('/videos', {
    method: 'POST',
    body: JSON.stringify(video),
  });
  return result.id;
};

export const getVideos = async (): Promise<VideoItem[]> => {
  return await apiCall('/videos');
};

export const deleteVideo = async (id: string) => {
  await apiCall(`/videos/${id}`, {
    method: 'DELETE',
  });
  // Also delete from IndexedDB if needed
};

// Village Stats functions
export const saveVillageStats = async (stats: VillageStats) => {
  await apiCall('/village-stats', {
    method: 'POST',
    body: JSON.stringify(stats),
  });
};

export const getVillageStats = async (): Promise<VillageStats | null> => {
  try {
    return await apiCall('/village-stats');
  } catch {
    return null;
  }
};

// Hero Content functions
export const saveHeroContent = async (content: HeroContent) => {
  await apiCall('/hero-content', {
    method: 'POST',
    body: JSON.stringify(content),
  });
};

export const getHeroContent = async (): Promise<HeroContent | null> => {
  try {
    return await apiCall('/hero-content');
  } catch {
    return null;
  }
};

// Site Config functions
export const saveSiteConfig = async (config: SiteConfig) => {
  await apiCall('/site-config', {
    method: 'POST',
    body: JSON.stringify(config),
  });
};

export const getSiteConfig = async (): Promise<SiteConfig | null> => {
  try {
    return await apiCall('/site-config');
  } catch {
    return null;
  }
};

// Always return false for Firebase configured
export const isFirebaseConfigured = false;