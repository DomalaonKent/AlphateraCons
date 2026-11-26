import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { ServicesService, ServiceItem, CommitmentItem, StatItem, IndustryItem } from './services.service';

@Component({
  selector: 'app-services',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './services.component.html',
  styleUrls: ['./services.component.scss']
})
export class ServicesComponent implements OnInit {
  private router = inject(Router);
  private servicesService = inject(ServicesService);

  commitments: CommitmentItem[] = [];
  coreServices: ServiceItem[] = [];
  stats: StatItem[] = [];
  industries: IndustryItem[] = [];
  serviceColumns = new Map<string, string[][]>();

  ngOnInit(): void {
    this.commitments  = this.servicesService.getCommitments();
    this.coreServices = this.servicesService.getCoreServices();
    this.stats        = this.servicesService.getStats();
    this.industries   = this.servicesService.getIndustries();

    this.coreServices.forEach(s => {
      const all = [...s.features, ...(s.extras ?? [])];
      if (s.extras?.length) {
        const half = Math.ceil(all.length / 2);
        this.serviceColumns.set(s.title, [all.slice(0, half), all.slice(half)]);
      } else {
        this.serviceColumns.set(s.title, [all]);
      }
    });
  }

  goToContacts(): void {
    this.router.navigate(['/dashboard'], { fragment: 'contacts' });
  }

  goTo(path: string): void { this.router.navigate([path]); }

  goToAbout(): void {
    this.router.navigate(['/dashboard/about']);
  }
}