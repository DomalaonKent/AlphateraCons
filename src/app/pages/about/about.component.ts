import { Component, HostListener, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { AboutService } from './about.service';

interface License {
  issuer: string;
  subtitle: string;
  idValue: string;
  title: string;
  validText: string;
  logo: string;
  logoFailed: boolean;
  file: string;
  preview: SafeResourceUrl;
}

@Component({
  selector: 'app-about',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './about.component.html',
  styleUrls: ['./about.component.scss']
})
export class AboutComponent {

  private aboutService = inject(AboutService);
  private router = inject(Router);
  private sanitizer = inject(DomSanitizer);

  whyItems = [
    {
      image: 'assets/images/qualityassu.jfif',
      title: 'QUALITY ASSURED',
      icon: 'quality',
      description: 'We deliver durable, high-quality materials and reliable engineering solutions that meet industry standards and requirements.'
    },
    {
      image: 'assets/images/truck1.jpg',
      title: 'ON-TIME DELIVERY',
      icon: 'clock',
      description: 'We value your time and ensure fast, efficient, and dependable project support and material delivery.'
    },
    {
      image: 'assets/images/safetyfirst.jpg',
      title: 'SAFETY FIRST',
      icon: 'safety',
      description: 'Safety is integrated into every stage of our operations, ensuring secure and compliant project execution.'
    },
    {
      image: 'assets/images/trusted.jpg',
      title: 'TRUSTED PARTNER',
      icon: 'handshake',
      description: 'We build strong relationships through integrity, transparency, professionalism, and consistent performance.'
    },
    {
      image: 'assets/images/innov.jpg',
      title: 'INNOVATIVE SOLUTIONS',
      icon: 'bulb',
      description: 'We continuously improve our services and technical capabilities to meet the evolving needs of our clients and industries.'
    },
    {
      image: 'assets/images/callsup.jpg',
      title: 'RESPONSIVE SUPPORT',
      icon: 'support',
      description: '24/7 availability to answer your needs, providing immediate assistance and technical guidance whenever required.'
    }
  ];

  activeWhy = 0; 

  toggleWhy(i: number) {
    this.activeWhy = this.activeWhy === i ? -1 : i;
  }

  private rawLicenses = [
    {
      issuer: 'PCAB',
      subtitle: 'License No.',
      idValue: '60402',
      title: 'Regular Contractor’s License · General Engineering (Category D)',
      validText: 'Valid: Aug 26, 2025 – Aug 26, 2026', // TODO: update once renewed
      logo: 'assets/logos/pcab.png',
      file: 'assets/documents/03 PCAB LICENSE_ALPHATERA CONSTRUCTION SUPPLY_8-26-25.pdf'
    },
    {
      issuer: 'PhilGEPS',
      subtitle: 'Platinum Membership',
      idValue: '',
      title: 'PhilGEPS Platinum Membership Certificate',
      validText: 'Registered Aug 28, 2025 · Valid until Feb 12, 2027',
      logo: 'assets/logos/philgeps.png',
      file: 'assets/documents/04 PHILGEPS PLATINUM.pdf'
    },
    {
      issuer: 'BIR',
      subtitle: 'Tax Clearance Certificate',
      idValue: '',
      title: 'Tax Clearance Certificate',
      validText: 'Valid: Jan 16, 2026 – Jan 16, 2027',
      logo: 'assets/logos/bir.png',
      file: 'assets/documents/08 TAX CLEARANCE.pdf'
    },
    {
      issuer: 'PRC',
      subtitle: 'Registration No.',
      idValue: '0007362',
      title: 'Registered Electrical Engineer · Engr. Cielito Z. Lachica',
      validText: 'Valid until Apr 6, 2029',
      logo: 'assets/logos/prc.png',
      file: 'assets/documents/02 CIELITO LACHICA_PRC LICENSE.pdf'
    },
    {
      issuer: 'PICE',
      subtitle: 'AMO Orientation Webinar',
      idValue: '',
      title: 'AMO Orientation Webinar · Certificate of Attendance',
      validText: 'July 24–25, 2025',
      logo: 'assets/logos/pice.png',
      file: 'assets/documents/06 AMO REGISTRATION CERTIFICATE_DTI.pdf'
    }
  ];

  licenses: License[] = this.rawLicenses.map(l => {
    const url = encodeURI(l.file); // handles spaces in filenames
    return {
      ...l,
      logoFailed: false,
      file: url,
      preview: this.sanitizer.bypassSecurityTrustResourceUrl(
        url + '#toolbar=0&navpanes=0&view=FitH'
      )
    };
  });

  year = new Date().getFullYear();
  selected: License | null = null;

  openCert(i: number) { this.selected = this.licenses[i]; }
  closeCert() { this.selected = null; }

  @HostListener('document:keydown.escape')
  onEsc() { this.closeCert(); }

  goTo(path: string) { this.router.navigate([path]); }
}