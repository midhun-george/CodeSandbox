import { Component, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';

export interface Milestone {
  id: number;
  year: string;
  title: string;
  companyOrContext: string;
  category: 'work' | 'project' | 'education';
  description: string;
  details: string[];
  skills: string[];
}

@Component({
  selector: 'app-roadmap',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './roadmap.component.html',
  styleUrls: ['./roadmap.component.css']
})
export class RoadmapComponent {
  // Category filter signal ('ALL' | 'work' | 'project' | 'education')
  activeCategory = signal<string>('ALL');

  // Expanded card tracking signal
  expandedId = signal<number | null>(null);

  // Roadmap Data
  milestones = signal<Milestone[]>([
    {
      id: 1,
      year: '2022 - 2023',
      title: 'Senior Software Engineer / Developer',
      companyOrContext: 'Tata Consultancy Services (TCS)',
      category: 'work',
      description: 'Engineered scalable web applications and enterprise solutions.',
      details: [
        'Developed robust frontend features using Angular and modern web technologies.',
        'Collaborated with cross-functional global teams to deliver high-quality client solutions.',
        'Optimized web performance and enforced clean code architecture standards.'
      ],
      skills: ['Angular', 'TypeScript', 'JavaScript', 'REST APIs', 'RxJS']
    },
    {
      id: 2,
      year: '2021 - 2022',
      title: 'Principal Solution Consultant',
      companyOrContext: 'EvoluteIQ',
      category: 'work',
      description: 'Worked on low-code/no-code hyperautomation platform features.',
      details: [
        'Built dynamic UI components and interactive user dashboards.',
        'Integrated complex backend services with real-time web interfaces.',
        'Improved state management and front-end execution performance.'
      ],
      skills: ['Angular', 'TypeScript', 'HTML5/CSS3', 'UI/UX']
    },
    {
      id: 3,
      year: '2016 - 2021',
      title: 'Software Engineer / Web Developer',
      companyOrContext: 'Quadwave Consulting Pvt Ltd',
      category: 'work',
      description: 'Delivered end-to-end web applications and client solution modules.',
      details: [
        'Developed modular web interfaces and component libraries.',
        'Maintained and refactored enterprise web products over a 5-year tenure.',
        'Collaborated directly with product owners to convert requirements into technical solutions.'
      ],
      skills: ['Angular', 'JavaScript', 'CSS/SCSS', 'HTML5', 'Git']
    },
    {
      id: 4,
      year: '2012 - 2015',
      title: 'Master of Computer Applications (MCA)',
      companyOrContext: 'Bangalore University',
      category: 'education',
      description: 'Post-graduate degree in Computer Applications & Software Engineering.',
      details: [
        'Specialized in Advanced Computer Science, Object-Oriented Programming, and Web Technologies.',
        'Completed practical projects focused on database systems and software design.'
      ],
      skills: ['Computer Science', 'OOP', 'Databases', 'Software Engineering']
    },
    {
      id: 5,
      year: '2009 - 2012',
      title: 'Bachelor of Science (BSc)',
      companyOrContext: 'Kannur University',
      category: 'education',
      description: 'Undergraduate degree laying foundational technical and analytical skills.',
      details: [
        'Core studies in Computer Fundamentals, Mathematics, and Analytical Problem Solving.'
      ],
      skills: ['Computer Fundamentals', 'Mathematics', 'Problem Solving']
    }
  ]);

  // Computed signal for dynamic filtering
  filteredMilestones = computed(() => {
    const category = this.activeCategory();
    if (category === 'ALL') return this.milestones();
    return this.milestones().filter(m => m.category === category);
  });

  setCategory(category: string) {
    this.activeCategory.set(category);
  }

  toggleExpand(id: number) {
    this.expandedId.set(this.expandedId() === id ? null : id);
  }
}