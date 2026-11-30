import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatListModule } from '@angular/material/list';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { AuthService } from '../../core/services/auth-service/auth-service';

type NavItem = {
  label: string;
  icon: string;
  route?: string;
  children?: { label: string; icon: string; route: string }[];
};

/*
 * entity: product
 * actions: ['GET', 'POST'] -> /product/view
 *
 * entity: product
 * actions: ['POST'] -> /product/new
 *
 */

@Component({
  selector: 'app-layout',
  imports: [
    RouterOutlet,
    RouterLink,
    RouterLinkActive,
    MatSidenavModule,
    MatToolbarModule,
    MatListModule,
    MatIconModule,
    MatButtonModule,
  ],
  templateUrl: './main-layout.html',
  styleUrl: './main-layout.scss',
})
export class MainLayout {
  private readonly router = inject(Router);
  private readonly authService = inject(AuthService);


  protected readonly opened = signal(true);

  private readonly produtosChildRoutes = ['/products', '/products-list', '/product-receive'];

  protected readonly produtosExpanded = signal(
    this.produtosChildRoutes.includes(this.router.url),
  );

  protected readonly navItems: NavItem[] = [
    { label: 'Vendas', icon: 'shopping_cart', route: '/sales' },

    { label: 'Cadastro', icon: 'add_circle', route: '/products' },
    { label: 'Listagem', icon: 'view_list', route: '/products-list' },
    { label: 'Recebimento', icon: 'move_to_inbox', route: '/product-receive' },

    { label: 'Fornecedores', icon: 'business', route: '/suppliers' },
    { label: 'Etiquetas', icon: 'label', route: '/labels' },
  ];

  protected toggleProdutos() {
    this.produtosExpanded.update(v => !v);
  }


}
