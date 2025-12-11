import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { facilitiesData } from '@/types/facilitiesData';
import { scopes } from '@/types/emissionsData';
import { LayoutGrid, MapPin, Wind, FileText, Settings } from 'lucide-react';

export interface SearchResult {
  id: string;
  title: string;
  description?: string;
  type: 'page' | 'facility' | 'emission' | 'report';
  url: string;
  icon?: any;
}

const pages: SearchResult[] = [
  {
    id: 'dashboard',
    title: 'Tổng quan',
    type: 'page',
    url: '/dashboard',
    icon: LayoutGrid,
  },
  {
    id: 'facilities',
    title: 'Danh sách Cơ sở',
    type: 'page',
    url: '/facilities',
    icon: MapPin,
  },
  {
    id: 'emissions',
    title: 'Quản lý Khí thải',
    type: 'page',
    url: '/emissions',
    icon: Wind,
  },
  {
    id: 'reports',
    title: 'Báo cáo & Xuất bản',
    type: 'page',
    url: '/reports',
    icon: FileText,
  },
  {
    id: 'settings',
    title: 'Cài đặt hệ thống',
    type: 'page',
    url: '/settings',
    icon: Settings,
  },
];

export const useSearch = () => {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');

  const allItems = useMemo(() => {
    const items: SearchResult[] = [...pages];

    // Add Facilities
    facilitiesData.forEach((f) => {
      items.push({
        id: f.id,
        title: f.name,
        description: f.location,
        type: 'facility',
        url: `/facilities`,
        icon: MapPin,
      });
    });

    // Add Emission Categories
    scopes.forEach((scope) => {
      scope.categories.forEach((cat) => {
        items.push({
          id: cat.id,
          title: cat.title,
          description: scope.title,
          type: 'emission',
          url: `/emissions`,
          icon: cat.icon,
        });
      });
    });

    return items;
  }, []);

  const results = useMemo(() => {
    if (!query.trim()) return [];
    const lowerQuery = query.toLowerCase();
    return allItems.filter(
      (item) =>
        item.title.toLowerCase().includes(lowerQuery) ||
        item.description?.toLowerCase().includes(lowerQuery),
    );
  }, [query, allItems]);

  return {
    query,
    setQuery,
    results,
    navigate,
  };
};
