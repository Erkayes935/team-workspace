import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { WorkspaceMember, WorkspaceRole } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { FilterTasksDto } from './dto/filter-tasks.dto';

@Injectable()
export class TasksService {
  constructor(private prisma: PrismaService) {}

  private async validateAssigneeMembership(
    workspaceId: string,
    assigneeId?: string,
  ) {
    if (!assigneeId) return;

    const member = await this.prisma.workspaceMember.findUnique({
      where: {
        userId_workspaceId: {
          userId: assigneeId,
          workspaceId,
        },
      },
    });

    if (!member) {
      throw new BadRequestException(
        'Assignee harus merupakan anggota dari workspace ini',
      );
    }
  }

  async create(workspaceId: string, creatorId: string, dto: CreateTaskDto) {
    await this.validateAssigneeMembership(workspaceId, dto.assigneeId);

    return this.prisma.task.create({
      data: {
        title: dto.title,
        description: dto.description,
        status: dto.status,
        priority: dto.priority,
        dueDate: dto.dueDate ? new Date(dto.dueDate) : undefined,
        workspaceId,
        creatorId,
        assigneeId: dto.assigneeId,
      },
      include: {
        creator: { select: { id: true, name: true, email: true } },
        assignee: { select: { id: true, name: true, email: true } },
      },
    });
  }

  async findAll(workspaceId: string, filter: FilterTasksDto) {
    return this.prisma.task.findMany({
      where: {
        workspaceId,
        ...(filter.status && { status: filter.status }),
        ...(filter.priority && { priority: filter.priority }),
        ...(filter.assigneeId && { assigneeId: filter.assigneeId }),
      },
      include: {
        creator: { select: { id: true, name: true, email: true } },
        assignee: { select: { id: true, name: true, email: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(workspaceId: string, taskId: string) {
    const task = await this.prisma.task.findFirst({
      where: { id: taskId, workspaceId },
      include: {
        creator: { select: { id: true, name: true, email: true } },
        assignee: { select: { id: true, name: true, email: true } },
      },
    });

    if (!task) {
      throw new NotFoundException('Task tidak ditemukan di workspace ini');
    }

    return task;
  }

  async update(workspaceId: string, taskId: string, dto: UpdateTaskDto) {
    await this.findOne(workspaceId, taskId);

    if (dto.assigneeId !== undefined) {
      await this.validateAssigneeMembership(workspaceId, dto.assigneeId);
    }

    return this.prisma.task.update({
      where: { id: taskId },
      data: {
        title: dto.title,
        description: dto.description,
        status: dto.status,
        priority: dto.priority,
        dueDate: dto.dueDate ? new Date(dto.dueDate) : undefined,
        assigneeId: dto.assigneeId,
      },
      include: {
        creator: { select: { id: true, name: true, email: true } },
        assignee: { select: { id: true, name: true, email: true } },
      },
    });
  }

  async remove(
    workspaceId: string,
    taskId: string,
    membership: WorkspaceMember,
  ) {
    const task = await this.findOne(workspaceId, taskId);

    const isPrivileged =
      membership.role === WorkspaceRole.OWNER ||
      membership.role === WorkspaceRole.ADMIN;
    const isCreator = task.creatorId === membership.userId;

    if (!isPrivileged && !isCreator) {
      throw new ForbiddenException(
        'Hanya OWNER, ADMIN, atau pembuat task yang dapat menghapus task ini',
      );
    }

    await this.prisma.task.delete({
      where: { id: taskId },
    });

    return { message: 'Task berhasil dihapus' };
  }
}
