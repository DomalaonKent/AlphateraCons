import { Injectable } from '@angular/core';

export interface ProjectItem {
  id: number;
  title: string;
  category: string;
  image: string;
  imagePosition?: string;
  description: string;
  highlights: string[];
}

export interface ProjectStatItem {
  value: string;
  label: string;
  icon: string;
}

export interface TestimonialItem {
  name: string;
  company: string;
  quote: string;
  avatar: string;
}

export type FilterCategory = 'All' | 'Infrastructure';

@Injectable({
  providedIn: 'root'
})
export class ProjectsService {

  getProjects(): ProjectItem[] {
    return [
      {
        id: 1,
        title: 'Evacuation Project',
        category: 'Infrastructure',
        image: 'assets/images/SR1.jpg',
        imagePosition: 'center',
        description: 'An evacuation center constructed by Alphatera Construction Supply, handled from start to finish by our team.',
        highlights: ['Built by Alphatera', 'Quality assured materials']
      },
      {
        id: 2,
        title: 'Road Concreting Project',
        category: 'Infrastructure',
        image: 'assets/images/RC1.jpg',
        imagePosition: 'center',
        description: 'A concrete road constructed by Alphatera Construction Supply, handled from start to finish by our team.',
        highlights: ['Built by Alphatera', 'Quality assured materials']
      },
      {
        id: 3,
        title: 'Solar Lights Project',
        category: 'Infrastructure',
        image: 'assets/images/SL1.jpg',
        imagePosition: 'center 20%',
        description: 'A solar street light project handled by Alphatera Construction Supply, from the pole foundations to the supply of the light poles.',
        highlights: ['Built by Alphatera', 'Quality assured materials']
      }
    ];
  }

  getProjectStats(): ProjectStatItem[] {
    return [];
  }

  getTestimonials(): TestimonialItem[] {
    return [];
  }

  getFilterCategories(): FilterCategory[] {
    return ['All', 'Infrastructure'];
  }

  filterProjects(projects: ProjectItem[], category: FilterCategory): ProjectItem[] {
    if (category === 'All') return projects;
    return projects.filter(p => p.category === category);
  }
}