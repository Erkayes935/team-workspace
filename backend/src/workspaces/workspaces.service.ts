import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { WorkspaceRole } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateWorkspaceDto } from './dto/create-workspace.dto';
import { UpdateWorkspaceDto } from './dto/update-workspace.dto';
import { AddMemberDto } from './dto/add-member.dto';
import { UpdateMemberRoleDto } from './dto/update-member-role.dto';

@Injectable()
export class WorkspacesService {
  constructor(private prisma: PrismaService) {}

  private generateSlug(name: string): string {
    const base = name
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
    const randomSuffix = Math.random().toString(36).substring(2, 7);
    return `${base}-${randomSuffix}`;
  }

  async create(userId: string, dto: CreateWorkspaceDto) {
    const slug = this.generateSlug(dto.name);

    return this.prisma.workspace.create({
      data: {
        name: dto.name,
        description: dto.description,
        slug,
        members: {
          create: {
            userId,
            role: WorkspaceRole.OWNER,
          },
        },
      },
      include: {
        members: {
          include: {
            user: { select: { id: true, name: true, email: true } },
          },
        },
      },
    });
  }

  async findAllForUser(userId: string) {
    const memberships = await this.prisma.workspaceMember.findMany({
      where: { userId },
      include: {
        workspace: {
          include: {
            _count: { select: { members: true, tasks: true } },
          },
        },
      },
      orderBy: { joinedAt: 'desc' },
    });

    return memberships.map((m) => ({
      ...m.workspace,
      currentUserRole: m.role,
    }));
  }

  async findOne(workspaceId: string) {
    const workspace = await this.prisma.workspace.findUnique({
      where: { id: workspaceId },
      include: {
        members: {
          include: {
            user: { select: { id: true, name: true, email: true } },
          },
          orderBy: { joinedAt: 'asc' },
        },
        _count: { select: { tasks: true } },
      },
    });

    if (!workspace) {
      throw new NotFoundException('Workspace tidak ditemukan');
    }

    return workspace;
  }

  async update(workspaceId: string, dto: UpdateWorkspaceDto) {
    return this.prisma.workspace.update({
      where: { id: workspaceId },
      data: {
        name: dto.name,
        description: dto.description,
      },
    });
  }

  async remove(workspaceId: string) {
    await this.prisma.workspace.delete({
      where: { id: workspaceId },
    });
    return { message: 'Workspace berhasil dihapus' };
  }

  async addMember(workspaceId: string, dto: AddMemberDto) {
    if (dto.role === WorkspaceRole.OWNER) {
      throw new BadRequestException('Tidak bisa menambahkan member langsung sebagai OWNER');
    }

    const userToAdd = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });

    if (!userToAdd) {
      throw new NotFoundException('User dengan email tersebut tidak ditemukan');
    }

    const existingMember = await this.prisma.workspaceMember.findUnique({
      where: {
        userId_workspaceId: {
          userId: userToAdd.id,
          workspaceId,
        },
      },
    });

    if (existingMember) {
      throw new ConflictException('User sudah menjadi anggota workspace ini');
    }

    return this.prisma.workspaceMember.create({
      data: {
        workspaceId,
        userId: userToAdd.id,
        role: dto.role || WorkspaceRole.MEMBER,
      },
      include: {
        user: { select: { id: true, name: true, email: true } },
      },
    });
  }

  async updateMemberRole(
    workspaceId: string,
    memberId: string,
    dto: UpdateMemberRoleDto,
  ) {
    if (dto.role === WorkspaceRole.OWNER) {
      throw new BadRequestException('Role tidak bisa diubah menjadi OWNER');
    }

    const member = await this.prisma.workspaceMember.findFirst({
      where: { id: memberId, workspaceId },
    });

    if (!member) {
      throw new NotFoundException('Member tidak ditemukan di workspace ini');
    }

    if (member.role === WorkspaceRole.OWNER) {
      throw new BadRequestException('Role OWNER tidak dapat diubah');
    }

    return this.prisma.workspaceMember.update({
      where: { id: memberId },
      data: { role: dto.role },
      include: {
        user: { select: { id: true, name: true, email: true } },
      },
    });
  }

  async removeMember(workspaceId: string, memberId: string) {
    const member = await this.prisma.workspaceMember.findFirst({
      where: { id: memberId, workspaceId },
    });

    if (!member) {
      throw new NotFoundException('Member tidak ditemukan di workspace ini');
    }

    if (member.role === WorkspaceRole.OWNER) {
      throw new BadRequestException('OWNER tidak bisa dikeluarkan dari workspace');
    }

    await this.prisma.workspaceMember.delete({
      where: { id: memberId },
    });

    return { message: 'Member berhasil dikeluarkan dari workspace' };
  }
}
