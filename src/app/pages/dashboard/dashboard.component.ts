import { Component, OnInit, AfterViewInit, inject, HostListener, signal, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterOutlet, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs/operators';
import { DashboardService, DashboardStats } from './dashboard.service';

const MAIL_ENDPOINT =
  typeof window !== 'undefined' && window.location.hostname === 'localhost'
    ? 'https://alphateracs.com/send-mail.php'
    : '/send-mail.php';

const LAT  = 12.9826047;
const LNG  = 124.0064862;
const ZOOM = 17;

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterOutlet],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss']
})
export class DashboardComponent implements OnInit, AfterViewInit {
  public router = inject(Router);
  private dashboardService = inject(DashboardService);
  private cdr = inject(ChangeDetectorRef);

  // Contact form
  cform = { name: '', email: '', subject: '', category: '', message: '', website: '' };
  cSending = false;
  cSuccess = false;
  cError = '';

  sidebarNarrow = false;
  sidebarVisible = false;
  isMobile = false;
  activeSection = 'home';
  isChildRoute = false;
  year = new Date().getFullYear();

  private homeMap: any = null;

  teamIndex = 0;
  allTeam = [
    { name: 'Cielito Zamar Lachica', role: 'President, Authorized Managing Officer (AMO)', photo: 'assets/images/pres1.jpg' },
  ];
  get visibleTeam() {
    return this.allTeam;
  }

  services = [
    {
      name: 'Material Supply',
      img:  'assets/images/Matsupply.jpg',
      desc: 'Quality materials for every construction need.',
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/></svg>'
    },
    {
      name: 'Equipment Rental',
      img:  'assets/images/equipmentrent.avif',
      desc: 'Rent reliable equipment for your project requirements.',
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a2 2 0 0 0-4 0v2M8 7V5a2 2 0 0 0-4 0v2"/></svg>'
    },
    {
      name: 'Delivery Services',
      img:  'assets/images/deliveryserv.jpg',
      desc: 'Timely and safe delivery straight to your construction site.',
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="1" y="3" width="15" height="13"/><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/></svg>'
    },
    {
      name: 'Project Support',
      img:  'assets/images/projectsupp.webp',
      desc: 'We support your project from start to completion.',
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/></svg>'
    },
    {
      name: 'Site Consultation',
      img:  'assets/images/sitecons.jpg',
      desc: 'Expert advice to help you build smarter and better.',
      icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>'
    },
  ];

 
  active = -1;
  toggleSpot(i: number): void { this.active = this.active === i ? -1 : i; }

  
    private spotGeo = [
    { x: 330,  y: 640, cardTop: 6 },   
    { x: 610,  y: 500, cardTop: 4 },   
    { x: 990,  y: 660, cardTop: 6 },   
    { x: 1215, y: 515, cardTop: 3 },   
    { x: 1495, y: 330, cardTop: 3 },   
  ];

  svcSpots = this.services.slice(0, 5).map((s, i) => {
    const g = this.spotGeo[i];
    return {
      ...s,
      n: '0' + (i + 1),
      left: (g.x / 1692) * 100,
      top: (g.y / 930) * 100,
      cardTop: g.cardTop
    };
  });

  projects = [
    {
      id: 1,
      title: 'Evacuation Project',
      category: 'Infrastructure',
      image: 'assets/images/SR1.jpg',
      imagePosition: 'center',
      description: 'An evacuation center constructed by Alphatera Construction Supply, handled from start to finish by our team.'
    },
    {
      id: 2,
      title: 'Road Concreting Project',
      category: 'Infrastructure',
      image: 'assets/images/RC1.jpg',
      imagePosition: 'center',
      description: 'A concrete road constructed by Alphatera Construction Supply, handled from start to finish by our team.'
    },
    {
      id: 3,
      title: 'Solar Lights Project',
      category: 'Infrastructure',
      image: 'assets/images/SL1.jpg',
      imagePosition: 'center 20%',
      description: 'A solar street light project handled by Alphatera Construction Supply, from the pole foundations to the supply of the light poles.'
    },
  ];

  stats: DashboardStats = { totalOrders: 0, pendingOrders: 0, completedOrders: 0 };

  ngOnInit(): void {
    this.isChildRoute = this.router.url.includes('/dashboard/about')
                     || this.router.url.includes('/dashboard/services')
                     || this.router.url.includes('/dashboard/projects')
                     || this.router.url.includes('/dashboard/our-team')
                     || this.router.url.includes('/dashboard/contacts');

    this.router.events.pipe(
  filter(e => e instanceof NavigationEnd)
).subscribe((e: any) => {
  this.isChildRoute = e.url.includes('/dashboard/about')
                  || e.url.includes('/dashboard/services')
                  || e.url.includes('/dashboard/projects')
                  || e.url.includes('/dashboard/our-team')
                  || e.url.includes('/dashboard/contacts');

  setTimeout(() => window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior }), 0);

  if (!this.isChildRoute) {
    setTimeout(() => {
      this.setupScrollSpy();
      this.initMap();
    }, 1000);
  }
});

    this.stats = this.dashboardService.getStats();
    this.checkMobile();

    if (!this.isChildRoute) {
      this.setupScrollSpy();
      setTimeout(() => {
        const el = document.querySelector('.hero') as HTMLElement;
        if (el) el.style.backgroundImage = "url('assets/images/homeback.jpg')";
      }, 0);
    }
  }

  ngAfterViewInit(): void {
    if (!this.isChildRoute) {
      Promise.resolve().then(() => {
        setTimeout(() => this.initMap(), 500);
      });
    }
  }

  private initMap(): void {
    if (this.homeMap) {
      this.homeMap.remove();
      this.homeMap = null;
    }

    const el = document.getElementById('home-map');
    if (!el) return;

    if (!document.getElementById('leaflet-css')) {
      const link = document.createElement('link');
      link.id = 'leaflet-css';
      link.rel = 'stylesheet';
      link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
      document.head.appendChild(link);
    }

    const initWithL = (L: any) => {
      if (this.homeMap) return;

      const icon = L.divIcon({
        className: '',
        html: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 36" width="32" height="48">
                 <path fill="#C0420A" stroke="#fff" stroke-width="1.2"
                   d="M12 0C5.373 0 0 5.373 0 12c0 9 12 24 12 24S24 21 24 12C24 5.373 18.627 0 12 0z"/>
                 <circle fill="#fff" cx="12" cy="12" r="4.5"/>
               </svg>`,
        iconSize: [32, 48],
        iconAnchor: [16, 48],
        popupAnchor: [0, -50]
      });

      this.homeMap = L.map('home-map', { zoomControl: true, scrollWheelZoom: false })
        .setView([LAT, LNG], ZOOM);

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors',
        maxZoom: 19
      }).addTo(this.homeMap);

      L.marker([LAT, LNG], { icon })
        .addTo(this.homeMap)
        .bindPopup(
          `<strong>Alphatera Construction Supply</strong><br>
           Anonas St., Gate 2, SPPVS<br>
           Bibincahan, Sorsogon City<br>
           Sorsogon 4700, Philippines`,
          { maxWidth: 220 }
        )
        .openPopup();

      setTimeout(() => this.homeMap?.invalidateSize(), 300);
    };

    if ((window as any).L) {
      initWithL((window as any).L);
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
    script.onload = () => initWithL((window as any).L);
    document.body.appendChild(script);
  }

  async submitContact(): Promise<void> {
    if (this.cSending) return;
    const f = this.cform;

    if (!f.name.trim() || !f.email.trim() || !f.message.trim()) {
      this.cError = 'Please fill in your name, email and message.';
      return;
    }

    this.cSending = true;
    this.cError = '';
    this.cSuccess = false;

    // send-mail.php has no "subject" field, so we prepend it to the message
    const message = f.subject.trim()
      ? `Subject: ${f.subject.trim()}\n\n${f.message.trim()}`
      : f.message.trim();

    try {
      const res = await fetch(MAIL_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: f.name,
          email: f.email,
          phone: '',
          category: f.category,
          message,
          agree: false,
          website: f.website   // honeypot
        })
      });
      const data = await res.json().catch(() => ({}));

      if (res.ok && data.success) {
        this.cSuccess = true;
        this.cform = { name: '', email: '', subject: '', category: '', message: '', website: '' };
        setTimeout(() => { this.cSuccess = false; this.cdr.detectChanges(); }, 8000);
      } else {
        this.cError = data.message || 'Something went wrong. Please try again.';
      }
    } catch {
      this.cError = 'Could not connect. Please check your internet and try again.';
    } finally {
      this.cSending = false;
      this.cdr.detectChanges();
    }
  }

  @HostListener('window:resize')
  checkMobile(): void { this.isMobile = window.innerWidth <= 768; }

  setupScrollSpy(): void {
    const sections = ['home','about','services','projects','team','contacts'];
    const observer = new IntersectionObserver(entries => {
      entries.forEach(e => { if (e.isIntersecting) this.activeSection = e.target.id; });
    }, { threshold: 0.35 });
    setTimeout(() => {
      sections.forEach(id => {
        const el = document.getElementById(id);
        if (el) observer.observe(el);
      });
    }, 300);
  }

  scrollTo(id: string): void {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
    if (this.isMobile) this.sidebarVisible = false;
  }

  toggleSidebar(): void {
    if (this.isMobile) this.sidebarVisible = !this.sidebarVisible;
    else this.sidebarNarrow = !this.sidebarNarrow;
  }

  toggleNarrow(): void { this.sidebarNarrow = !this.sidebarNarrow; }
  closeSidebar(): void { this.sidebarVisible = false; }

  teamNext(): void {
    const perPage = this.isMobile ? 1 : 4;
    if (this.teamIndex + perPage < this.allTeam.length) this.teamIndex += 1;
  }
  teamPrev(): void {
    if (this.teamIndex > 0) this.teamIndex -= 1;
  }

    private navigateTop(commands: any[]): void {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
    this.router.navigate(commands).then(() => {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
      requestAnimationFrame(() =>
        window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior })
      );
    });
    if (this.isMobile) this.sidebarVisible = false;
  }

  goToHome(): void      { this.navigateTop(['/dashboard']); }
  goToAbout(): void     { this.navigateTop(['/dashboard/about']); }
  goToServices(): void  { this.navigateTop(['/dashboard/services']); }
  goToProjects(): void  { this.navigateTop(['/dashboard/projects']); }
  openProject(id: number, event?: Event): void {
    event?.preventDefault();
    this.navigateTop(['/dashboard/projects', id]);
  }
  goToOurTeam(): void   { this.navigateTop(['/dashboard/our-team']); }
  goToContacts(): void  { this.navigateTop(['/dashboard/contacts']); }
}