import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../../core/services/auth-service/auth-service';
import { MATERIAL_MODULES } from '../../shared/material/material.imports';

type NavItem = {
  label: string;
  icon: string;
  route?: string;
  children?: { label: string; icon: string; route: string }[];
};

interface SidebarItem {
  icon: string,
  label: string,
  url: string
}

@Component({
  selector: 'app-layout',
  imports: [
    RouterOutlet,
    RouterLink,
    RouterLinkActive,
    MATERIAL_MODULES
],
  templateUrl: './main-layout.html',
  styleUrl: './main-layout.scss',
})
export class MainLayout {
  private readonly router = inject(Router);
  private readonly authService = inject(AuthService);


  protected readonly opened = signal(true);



  protected readonly sidebarItems: SidebarItem[] = [
    {
      icon: 'assignment_ind',
      label: 'Cargo',
      url: '/auth/role/view'
    },
    {
      icon: 'person',
      label: 'Usuário',
      url: '/auth/user/view'
    }
  ];
}
