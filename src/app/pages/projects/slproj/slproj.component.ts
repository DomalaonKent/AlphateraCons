import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';

@Component({
  selector: 'app-slproj',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './slproj.component.html',
  styleUrls: ['./slproj.component.scss']
})
export class SlprojComponent implements OnInit, OnDestroy {

  // ─── DITO LANG ANG PAGBABAGUHIN SA BAWAT PROJECT ───────────────
  title = 'Solar Lights Project';
  category = 'Infrastructure';
  description =
    'The Solar Lights Project is a solar street light project handled by Alphatera Construction Supply, from the pole foundations to the supply of the light poles. Our team prepared the pole bases, including the excavation and steel reinforcement, so each pole stands firmly in place. Quality steel poles were supplied to withstand strong winds and weather. The solar lights help brighten the road and improve safety for the community at night.';
  highlights = ['Built by Alphatera', 'Quality assured materials'];

  /** Lahat ng pictures. Yung una ang unang lalabas sa malaking view. */
  gallery: string[] = [
    'assets/images/SL1.jpg',
    'assets/images/SL2.jpg',
    'assets/images/SL3.jpg',
    'assets/images/SL4.jpg',
    'assets/images/SL5.jpg',
    'assets/images/poste1.jpg',
    'assets/images/poste2.jpg',
    'assets/images/poste3.jpg'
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