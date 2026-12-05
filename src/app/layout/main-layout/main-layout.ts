import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../../core/services/auth-service/auth-service';
import { MATERIAL_MODULES } from '../../shared/material/material.imports';
import { entitiesMap } from '../../shared/constant/systemEntities.enum';

interface SidebarItem {
  icon: string;
  label: string;
  url: string;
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
  private readonly authService = inject(AuthService);

  protected readonly opened = signal(true);

  protected readonly sidebarItems = computed<SidebarItem[]>(() =>
    entitiesMap
      .map((entity) => ({
        icon: entity.icon,
        label: entity.label,
        url: this.authService.getEntityRoute(entity.key, entity.route),
      }))
      .filter((item): item is SidebarItem => item.url !== null)
  );
}
