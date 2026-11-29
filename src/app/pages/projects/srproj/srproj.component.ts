import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';

@Component({
  selector: 'app-srproj',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './srproj.component.html',
  styleUrls: ['./srproj.component.scss']
})
export class SrprojComponent implements OnInit, OnDestroy {

  // ─── DITO LANG ANG PAGBABAGUHIN SA BAWAT PROJECT ───────────────
  title = 'Evacuation Project';
  category = 'Infrastructure';
  description =
    'The Evacuation Project is an evacuation center constructed by Alphatera Construction Supply, handled from start to finish by our team. It is built to give the community a safe and sturdy shelter during typhoons and other emergencies. Our crew took care of the construction work, from the foundation and structural columns up to the walls and finishing of the building. Quality materials were used throughout to make sure the structure is durable and built to last.';
  highlights = ['Built by Alphatera', 'Quality assured materials'];

  /** Lahat ng pictures. Yung una ang unang lalabas sa malaking view. */
  gallery: string[] = [
    'assets/images/SR1.jpg',
    'assets/images/SR2.jpg',
    'assets/images/SR3.jpg',
    'assets/images/SR4.jpg',
    'assets/images/srmain.jpg'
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