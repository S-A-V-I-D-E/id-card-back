import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { DemoStore } from '../../../shared/demo-store.service';

@Component({
  imports: [FormsModule, RouterLink],
  selector: 'app-login-page',
  styleUrl: './login-page.scss',
  templateUrl: './login-page.html',
})
export class LoginPage {
  protected username = 'operador.demo';
  protected password = 'demo';
  protected errorMessage = '';
  private readonly store = inject(DemoStore);
  private readonly router = inject(Router);

  protected login(): void {
    if (!this.store.login(this.username, this.password)) {
      this.errorMessage = 'Escribe un usuario y una contraseña para continuar.';
      return;
    }

    this.errorMessage = '';
    void this.router.navigate(['/inicio']);
  }
}
