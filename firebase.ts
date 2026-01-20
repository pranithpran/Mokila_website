import { initializeApp } from 'firebase/app';
import { getFirestore, collection, addDoc, getDocs, deleteDoc, doc, updateDoc, setDoc } from 'firebase/firestore';
import { getStorage, ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { WardMember, Sarpanch, Post, DailyPost, GalleryItem, ForumMessage, UserRequest, ApprovedUser, VillageStats, HeroContent, SiteConfig, VideoItem } from './types';

const firebaseConfig = {
  // Add your Firebase config here
  apiKey: process.env.VITE_FIREBASE_API_KEY || "demo-key",
  authDomain: process.env.VITE_FIREBASE_AUTH_DOMAIN || "demo.firebaseapp.com",
  projectId: process.env.VITE_FIREBASE_PROJECT_ID || "demo-project",
  storageBucket: process.env.VITE_FIREBASE_STORAGE_BUCKET || "demo.appspot.com",
  messagingSenderId: process.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "123456789",
  appId: process.env.VITE_FIREBASE_APP_ID || "demo-app-id"
};

// Check if Firebase is properly configured
const isFirebaseConfigured = process.env.VITE_FIREBASE_API_KEY && 
                            process.env.VITE_FIREBASE_PROJECT_ID && 
                            !process.env.VITE_FIREBASE_API_KEY.includes('demo');

let app;
let db;
let storage;

try {
  app = initializeApp(firebaseConfig);
  db = getFirestore(app);
  storage = getStorage(app);
} catch (error) {
  console.warn('Firebase initialization failed, using local storage fallback:', error);
}

// Generic collection functions
const saveToCollection = async (collectionName: string, data: any) => {
  console.log(`Attempting to save to ${collectionName}:`, data);
  if (!isFirebaseConfigured || !db) {
    console.log('Firebase not configured, skipping database save');
    throw new Error('Firebase not configured');
  }

  try {
    const docRef = await addDoc(collection(db, collectionName), data);
    console.log(`Successfully saved to ${collectionName} with ID:`, docRef.id);
    return docRef.id;
  } catch (error) {
    console.error(`Error saving to ${collectionName}:`, error);
    throw error;
  }
};

const getFromCollection = async (collectionName: string) => {
  console.log(`Attempting to get from ${collectionName}`);
  if (!isFirebaseConfigured || !db) {
    console.log('Firebase not configured, returning empty array');
    return [];
  }

  try {
    const querySnapshot = await getDocs(collection(db, collectionName));
    const data = querySnapshot.docs.map(doc => ({ ...doc.data(), id: doc.id }));
    console.log(`Retrieved ${data.length} items from ${collectionName}:`, data);
    return data;
  } catch (error) {
    console.error(`Error getting from ${collectionName}:`, error);
    return [];
  }
};

const updateInCollection = async (collectionName: string, id: string, data: any) => {
  if (!isFirebaseConfigured || !db) {
    console.log('Firebase not configured, skipping database update');
    throw new Error('Firebase not configured');
  }
  
  try {
    await updateDoc(doc(db, collectionName, id), data);
  } catch (error) {
    console.error(`Error updating ${collectionName}:`, error);
    throw error;
  }
};

const deleteFromCollection = async (collectionName: string, id: string) => {
  if (!isFirebaseConfigured || !db) {
    console.log('Firebase not configured, skipping database delete');
    throw new Error('Firebase not configured');
  }
  
  try {
    await deleteDoc(doc(db, collectionName, id));
  } catch (error) {
    console.error(`Error deleting from ${collectionName}:`, error);
    throw error;
  }
};

// Ward Members functions
export const saveWardMember = async (member: WardMember) => {
  return await saveToCollection('wardMembers', member);
};

export const getWardMembers = async (): Promise<WardMember[]> => {
  return await getFromCollection('wardMembers') as WardMember[];
};

export const deleteWardMember = async (id: string) => {
  return await deleteFromCollection('wardMembers', id);
};

// Posts functions
export const savePost = async (post: Post) => {
  return await saveToCollection('posts', post);
};

export const getPosts = async (): Promise<Post[]> => {
  return await getFromCollection('posts') as Post[];
};

export const updatePost = async (id: string, post: Partial<Post>) => {
  return await updateInCollection('posts', id, post);
};

export const deletePost = async (id: string) => {
  return await deleteFromCollection('posts', id);
};

// Sarpanchs functions
export const saveSarpanch = async (sarpanch: Sarpanch) => {
  return await saveToCollection('sarpanchs', sarpanch);
};

export const getSarpanchs = async (): Promise<Sarpanch[]> => {
  return await getFromCollection('sarpanchs') as Sarpanch[];
};

export const updateSarpanch = async (id: string, sarpanch: Partial<Sarpanch>) => {
  return await updateInCollection('sarpanchs', id, sarpanch);
};

export const deleteSarpanch = async (id: string) => {
  return await deleteFromCollection('sarpanchs', id);
};

// Daily Posts functions
export const saveDailyPost = async (post: DailyPost) => {
  return await saveToCollection('dailyPosts', post);
};

export const getDailyPosts = async (): Promise<DailyPost[]> => {
  return await getFromCollection('dailyPosts') as DailyPost[];
};

export const updateDailyPost = async (id: string, post: Partial<DailyPost>) => {
  return await updateInCollection('dailyPosts', id, post);
};

export const deleteDailyPost = async (id: string) => {
  return await deleteFromCollection('dailyPosts', id);
};

// Gallery functions
export const saveGalleryItem = async (item: GalleryItem) => {
  return await saveToCollection('gallery', item);
};

export const getGallery = async (): Promise<GalleryItem[]> => {
  return await getFromCollection('gallery') as GalleryItem[];
};

export const deleteGalleryItem = async (id: string) => {
  return await deleteFromCollection('gallery', id);
};

// Forum functions
export const saveForumMessage = async (message: ForumMessage) => {
  return await saveToCollection('forum', message);
};

export const getForumMessages = async (): Promise<ForumMessage[]> => {
  return await getFromCollection('forum') as ForumMessage[];
};

export const updateForumMessage = async (id: string, message: Partial<ForumMessage>) => {
  return await updateInCollection('forum', id, message);
};

// User Requests functions
export const saveUserRequest = async (request: UserRequest) => {
  return await saveToCollection('userRequests', request);
};

export const getUserRequests = async (): Promise<UserRequest[]> => {
  return await getFromCollection('userRequests') as UserRequest[];
};

export const updateUserRequest = async (id: string, request: Partial<UserRequest>) => {
  return await updateInCollection('userRequests', id, request);
};

// Approved Users functions
export const saveApprovedUser = async (user: ApprovedUser) => {
  return await saveToCollection('approvedUsers', user);
};

export const getApprovedUsers = async (): Promise<ApprovedUser[]> => {
  return await getFromCollection('approvedUsers') as ApprovedUser[];
};

export const deleteApprovedUser = async (id: string) => {
  return await deleteFromCollection('approvedUsers', id);
};

// Site configuration functions
export const saveSiteConfig = async (config: SiteConfig) => {
  if (!isFirebaseConfigured || !db) {
    throw new Error('Firebase not configured');
  }
  try {
    await setDoc(doc(db, 'config', 'siteConfig'), config);
    return 'siteConfig';
  } catch (error) {
    console.error('Error saving site config:', error);
    throw error;
  }
};

export const getSiteConfig = async (): Promise<SiteConfig | null> => {
  if (!isFirebaseConfigured || !db) {
    return null;
  }
  try {
    const querySnapshot = await getDocs(collection(db, 'config'));
    if (!querySnapshot.empty) {
      const doc = querySnapshot.docs[0];
      return doc.data() as SiteConfig;
    }
    return null;
  } catch (error) {
    console.error('Error getting site config:', error);
    return null;
  }
};

// Stats functions
export const saveVillageStats = async (stats: VillageStats) => {
  if (!isFirebaseConfigured || !db) {
    throw new Error('Firebase not configured');
  }
  try {
    await setDoc(doc(db, 'config', 'villageStats'), stats);
    return 'villageStats';
  } catch (error) {
    console.error('Error saving village stats:', error);
    throw error;
  }
};

export const getVillageStats = async (): Promise<VillageStats | null> => {
  if (!isFirebaseConfigured || !db) {
    return null;
  }
  try {
    const querySnapshot = await getDocs(collection(db, 'config'));
    const statsDoc = querySnapshot.docs.find(doc => doc.id === 'villageStats');
    return statsDoc ? statsDoc.data() as VillageStats : null;
  } catch (error) {
    console.error('Error getting village stats:', error);
    return null;
  }
};

// Hero content functions
export const saveHeroContent = async (hero: HeroContent) => {
  if (!isFirebaseConfigured || !db) {
    throw new Error('Firebase not configured');
  }
  try {
    await setDoc(doc(db, 'config', 'heroContent'), hero);
    return 'heroContent';
  } catch (error) {
    console.error('Error saving hero content:', error);
    throw error;
  }
};

export const getHeroContent = async (): Promise<HeroContent | null> => {
  if (!isFirebaseConfigured || !db) {
    return null;
  }
  try {
    const querySnapshot = await getDocs(collection(db, 'config'));
    const heroDoc = querySnapshot.docs.find(doc => doc.id === 'heroContent');
    return heroDoc ? heroDoc.data() as HeroContent : null;
  } catch (error) {
    console.error('Error getting hero content:', error);
    return null;
  }
};

// Image upload function
export const uploadImage = async (base64Data: string, fileName: string): Promise<string> => {
  if (!isFirebaseConfigured || !storage) {
    console.log('Firebase Storage not configured, returning base64 data');
    return base64Data; // Fallback to base64
  }

  try {
    // Convert base64 to blob
    const response = await fetch(base64Data);
    const blob = await response.blob();

    const storageRef = ref(storage, `images/${fileName}`);
    await uploadBytes(storageRef, blob);
    const downloadURL = await getDownloadURL(storageRef);
    return downloadURL;
  } catch (error) {
    console.error('Error uploading image:', error);
    return base64Data; // Fallback to base64
  }
};

// Video functions
export const saveVideo = async (video: VideoItem) => {
  return await saveToCollection('videos', video);
};

export const getVideos = async (): Promise<VideoItem[]> => {
  return await getFromCollection('videos') as VideoItem[];
};

export const deleteVideo = async (id: string) => {
  // Try Firebase first
  try {
    await deleteFromCollection('videos', id);
  } catch (error) {
    console.log('Firebase delete failed, trying local delete');
  }

  // Delete from IndexedDB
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

  // Remove from localStorage
  try {
    const savedVideos = localStorage.getItem('videos');
    if (savedVideos) {
      const videos = JSON.parse(savedVideos);
      const filtered = videos.filter((v: VideoItem) => v.id !== id);
      localStorage.setItem('videos', JSON.stringify(filtered));
    }
  } catch (error) {
    console.error('Error updating localStorage:', error);
  }
};

// IndexedDB helper for video storage
const openVideoDB = (): Promise<IDBDatabase> => {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('VillageVideosDB', 1);
    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);
    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result;
      if (!db.objectStoreNames.contains('videos')) {
        db.createObjectStore('videos', { keyPath: 'id' });
      }
    };
  });
};

const storeVideoBlob = async (id: string, blob: Blob, metadata: any): Promise<void> => {
  const db = await openVideoDB();
  const transaction = db.transaction(['videos'], 'readwrite');
  const store = transaction.objectStore('videos');
  await new Promise<void>((resolve, reject) => {
    const request = store.put({ id, blob, metadata, timestamp: Date.now() });
    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
};

const getVideoBlob = async (id: string): Promise<{blob: Blob, metadata: any} | null> => {
  const db = await openVideoDB();
  const transaction = db.transaction(['videos'], 'readonly');
  const store = transaction.objectStore('videos');
  return new Promise((resolve, reject) => {
    const request = store.get(id);
    request.onsuccess = () => {
      if (request.result) {
        const blob = request.result.blob;
        console.log('Retrieved blob from IndexedDB:', {
          id,
          blobSize: blob.size,
          blobType: blob.type,
          metadata: request.result.metadata
        });
        resolve({ blob, metadata: request.result.metadata });
      } else {
        console.log('No blob found in IndexedDB for id:', id);
        resolve(null);
      }
    };
    request.onerror = () => reject(request.error);
  });
};

// Video upload function
export const uploadVideo = async (file: File): Promise<string> => {
  if (isFirebaseConfigured && storage) {
    try {
      const storageRef = ref(storage, `videos/${Date.now()}-${file.name}`);
      await uploadBytes(storageRef, file);
      const downloadURL = await getDownloadURL(storageRef);
      return downloadURL;
    } catch (error) {
      console.error('Error uploading video to Firebase:', error);
      // Fall back to local storage
    }
  }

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

export { db, isFirebaseConfigured };