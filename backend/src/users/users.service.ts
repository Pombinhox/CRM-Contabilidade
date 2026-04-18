import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User, UserRole, Setor } from './user.entity';

export interface CreateUserDto {
  nome: string;
  email: string;
  senha: string;
  cargo?: UserRole;
  setor?: Setor;
  tenant_id: string;
}

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private userRepo: Repository<User>,
  ) {}

  async create(dto: CreateUserDto): Promise<User> {
    const exists = await this.userRepo.findOne({ where: { email: dto.email } });
    if (exists) throw new ConflictException('Email já cadastrado');

    const user = this.userRepo.create(dto);
    return this.userRepo.save(user);
  }

  async findByEmail(email: string): Promise<User> {
    return this.userRepo
      .createQueryBuilder('user')
      .addSelect('user.senha')
      .where('user.email = :email', { email })
      .getOne();
  }

  async findById(id: string): Promise<User> {
    const user = await this.userRepo.findOne({
      where: { id },
      relations: ['tenant'],
    });
    if (!user) throw new NotFoundException('Usuário não encontrado');
    return user;
  }

  async findByTenant(tenant_id: string): Promise<User[]> {
    return this.userRepo.find({
      where: { tenant_id, ativo: true },
      order: { nome: 'ASC' },
    });
  }

  async update(id: string, tenant_id: string, data: Partial<User>): Promise<User> {
    await this.userRepo.update({ id, tenant_id }, data);
    return this.findById(id);
  }

  async remove(id: string, tenant_id: string): Promise<void> {
    await this.userRepo.update({ id, tenant_id }, { ativo: false });
  }
}
