
export interface Post {
  id: string;
  title: string;
  content: string;
  type: 'announcement' | 'festival' | 'work' | 'event';
  date: string;
  imageUrl?: string;
  author: string;
}

export interface WardMember {
  id: string;
  name: string;
  photo: string;
  wardNumber: string;
  period: string;
}

export interface Sarpanch {
  id: string;
  name: string;
  term: string;
  photo: string;
  description: string;
  achievements: string[]; 
  isCurrent?: boolean;
  wardMembers?: WardMember[];
}

export interface DailyPost {
  id: string;
  content: string;
  imageUrl?: string;
  timestamp: string;
  likes: number;
}

export interface VillageStats {
  population: string;
  households: string;
  literacy: string;
  area: string;
}

export interface GalleryItem {
  id: string;
  url: string;
  type: 'image' | 'video';
  caption: string;
}

export interface VideoItem {
  id: string;
  url: string;
  title: string;
  description: string;
  uploadedAt: string;
}

export interface ForumMessage {
  id: string;
  user: string;
  message: string;
  timestamp: string;
  likes: number;
  category: string;
}

export interface UserRequest {
  id: string;
  name: string;
  email: string;
  reason: string;
  timestamp: string;
  status: 'pending' | 'approved' | 'rejected';
}

export interface ApprovedUser {
  id: string;
  name: string;
  assignedId: string;
}

export interface HeroContent {
  headline: string;
  subheadline: string;
  welcomeText: string;
}

export interface SiteConfig {
  announcementHeader: string;
  statsHeader: string;
  galleryHeader: string;
  villageMomentsHeader: string;
  forumHeader: string;
  historyHeader: string;
  dailyFeedHeader: string;
  footerText: string;
}
