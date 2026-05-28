import { Component, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { ToastService } from '../../services/toast.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  templateUrl: './navbar.html',
  styleUrl: './navbar.scss'
})
export class NavbarComponent {
  isScrolled = false;
  isMobileMenuOpen = false;

  constructor(private toastService: ToastService) {}

  @HostListener('window:scroll', [])
  onWindowScroll() {
    this.isScrolled = window.scrollY > 50;
  }

  toggleMobileMenu() {
    this.isMobileMenuOpen = !this.isMobileMenuOpen;
  }

  triggerLogin() {
    this.toastService.showInfo('Secure Login Portal is currently active in staging mode. Please Register to begin.', 5000);
  }

  scrollToSection(sectionId: string) {
    this.isMobileMenuOpen = false;
    
    // If we're on the home page, scroll directly. Otherwise, rely on routing (or let it go)
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      // Mock page navigation alert if not found
      console.log(`Scroll navigation to #${sectionId}`);
    }
  }
}
