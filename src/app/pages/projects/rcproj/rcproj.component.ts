import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';

@Component({
  selector: 'app-rcproj',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './rcproj.component.html',
  styleUrls: ['./rcproj.component.scss']
})
export class RcprojComponent implements OnInit, OnDestroy {

  // ─── DITO LANG ANG PAGBABAGUHIN SA BAWAT PROJECT ───────────────
  title = 'Road Concreting Project';
  category = 'Infrastructure';
  description =
    'The Road Concreting Project is a concrete road constructed by Alphatera Construction Supply, handled from start to finish by our team. The new concrete pavement gives residents, motorists and pedestrians a smoother, safer and more durable road. The work also includes drainage grates and side canals that help manage rainwater along the road. Quality materials were used to make sure the road stays strong under daily traffic and changing weather.';
  highlights = ['Built by Alphatera', 'Quality assured materials'];

  /** Lahat ng pictures. Yung una ang unang lalabas sa malaking view. */
  gallery: string[] = [
    'assets/images/RC1.jpg',
    'assets/images/RC2.jpg',
    'assets/images/RC3.jpg'
  ];
  // ────────────────────────────────────────────────────────────────

  activeImage = 0;

  /** Auto play: ilang milliseconds bago lumipat sa susunod na picture */
  autoPlayMs = 1300;
  private timer: any = null;

  constructor(private router: Router) {}

  ngOnInit(): void { this.startAutoPlay(); }

  ngOnDestroy(): void { this.stopAutoPlay(); }

  startAutoPlay(): void {
    this.stopAutoPlay();
    if (this.gallery.length < 2) return;
    this.timer = setInterval(() => {
      this.activeImage = (this.activeImage + 1) % this.gallery.length;
    }, this.autoPlayMs);
  }

  stopAutoPlay(): void {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }

  /** Mga picture sa baba: lahat ng hindi kasalukuyang nasa malaking view */
  get others(): { src: string; index: number }[] {
    return this.gallery
      .map((src, index) => ({ src, index }))
      .filter(item => item.index !== this.activeImage);
  }

  selectImage(i: number): void {
    this.activeImage = i;
    this.startAutoPlay();
  }

  prev(): void {
    this.activeImage = (this.activeImage - 1 + this.gallery.length) % this.gallery.length;
    this.startAutoPlay();
  }

  next(): void {
    this.activeImage = (this.activeImage + 1) % this.gallery.length;
    this.startAutoPlay();
  }

  goBack(): void { this.router.navigate(['/dashboard/projects']); }

  goToContacts(): void { this.router.navigate(['/dashboard/contacts']); }
}