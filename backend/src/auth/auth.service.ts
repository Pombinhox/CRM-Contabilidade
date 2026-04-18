import { Injectable, UnauthorizedException, BadRequestException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from '../users/users.service';
import { TenantsService } from '../tenants/tenants.service';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private tenantsService: TenantsService,
    private jwtService: JwtService,
  ) {}

  async login(email: string, senha: string) {
    const user = await this.usersService.findByEmail(email);
    if (!user) throw new UnauthorizedException('Credenciais inválidas');

    const valid = await user.validatePassword(senha);
    if (!valid) throw new UnauthorizedException('Credenciais inválidas');

    if (!user.ativo) throw new UnauthorizedException('Usuário inativo');

    const payload = {
      sub: user.id,
      email: user.email,
      cargo: user.cargo,
      tenant_id: user.tenant_id,
    };

    return {
      access_token: this.jwtService.sign(payload),
      user: {
        id: user.id,
        nome: user.nome,
        email: user.email,
        cargo: user.cargo,
        setor: user.setor,
        tenant_id: user.tenant_id,
      },
    };
  }

  async register(data: {
    nome: string;
    email: string;
    senha: string;
    escritorioNome: string;
    escritorioSlug: string;
  }) {
    // Verifica se slug já existe
    const existingTenant = await this.tenantsService.findBySlug(data.escritorioSlug);
    if (existingTenant) throw new BadRequestException('Slug já está em uso');

    // Cria o tenant (escritório)
    const tenant = await this.tenantsService.create({
      nome: data.escritorioNome,
      slug: data.escritorioSlug,
    });

    // Cria o usuário admin
    const user = await this.usersService.create({
      nome: data.nome,
      email: data.email,
      senha: data.senha,
      cargo: 'admin' as any,
      tenant_id: tenant.id,
    });

    return this.login(data.email, data.senha);
  }
}
