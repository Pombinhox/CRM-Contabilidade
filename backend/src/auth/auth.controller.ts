import { Controller, Post, Body, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { AuthService } from './auth.service';

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Login do usuário' })
  login(@Body() body: { email: string; senha: string }) {
    return this.authService.login(body.email, body.senha);
  }

  @Post('register')
  @ApiOperation({ summary: 'Registro de novo escritório + admin' })
  register(
    @Body()
    body: {
      nome: string;
      email: string;
      senha: string;
      escritorioNome: string;
      escritorioSlug: string;
    },
  ) {
    return this.authService.register(body);
  }
}
