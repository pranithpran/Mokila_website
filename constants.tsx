
import React from 'react';
import {
  Home,
  Users,
  Megaphone,
  Image as ImageIcon,
  History,
  MessageSquare,
  Video,
  Trash2
} from 'lucide-react';
import { Post } from './types';

export const PANCHAYAT_NAME_KEY = 'panchayat_name';
export const DEFAULT_PANCHAYAT_NAME = 'Mokila Gram Panchayat';

export const NAV_ITEMS = [
  { label: 'Home', path: '/', icon: <Home size={18} /> },
  { label: 'Announcements', path: '/announcements', icon: <Megaphone size={18} /> },
  { label: 'Gallery', path: '/gallery', icon: <ImageIcon size={18} /> },
  { label: 'Village Moments', path: '/village-moments', icon: <Video size={18} /> },
  { label: 'Community Forum', path: '/community', icon: <MessageSquare size={18} /> },
  { label: 'History', path: '/history', icon: <History size={18} /> },
  { label: 'Ward Council', path: '/ward-council', icon: <Users size={18} /> },
];

export const MOCK_SARPANCHS = [
  {
    id: '1',
    name: 'Mrs. Rajeshwari Devi',
    term: '2020 - Present',
    photo: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=400&h=500',
    description: 'Focusing on clean water, primary education, and digital literacy in the village. Pioneered the solar street lighting project and modern drainage systems.',
    isCurrent: true,
    wardMembers: []
  },
  {
    id: '2',
    name: 'Mr. Vijay Kumar',
    term: '2015 - 2020',
    photo: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=400&h=500',
    description: 'Renovated the village primary school and introduced self-help groups for women. Led the successful "Green Village" initiative.',
    isCurrent: false,
    wardMembers: []
  },
  {
    id: '3',
    name: 'Mr. Ram Singh',
    term: '2010 - 2015',
    photo: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&q=80&w=400&h=500',
    description: 'Implemented the first major irrigation network and paved the internal village roads. Known for his transparent administration.',
    isCurrent: false,
    wardMembers: []
  },
  {
    id: '4',
    name: 'Late Smt. Maya Devi',
    term: '2005 - 2010',
    photo: 'https://images.unsplash.com/photo-1589317621102-f146d1f1e347?auto=format&fit=crop&q=80&w=400&h=500',
    description: 'Champion of girl child education and healthcare. Established the first village clinic.',
    isCurrent: false,
    wardMembers: []
  }
];

export const MOCK_POSTS: Post[] = [
  {
    id: 'p1',
    title: 'Village Harvest Festival 2024',
    content: 'We are organizing the annual harvest festival this weekend at the village ground. Traditional sports, food stalls, and folk music await everyone! Time: 10:00 AM onwards.',
    type: 'festival',
    date: '2024-05-15',
    imageUrl: 'https://images.unsplash.com/photo-1532375810709-75b1da00537c?auto=format&fit=crop&q=80&w=800',
    author: 'Sarpanch Office'
  },
  {
    id: 'p2',
    title: 'New Water Tank Construction',
    content: 'Construction for the new 50,000-liter overhead water tank has begun near the west wing. Residents are advised to take alternate routes.',
    type: 'work',
    date: '2024-05-10',
    imageUrl: 'https://images.unsplash.com/photo-1541544741938-0af808871cc0?auto=format&fit=crop&q=80&w=800',
    author: 'Village Works Dept'
  }
];
