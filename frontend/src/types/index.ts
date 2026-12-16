export type WorkspaceRole = 'OWNER' | 'ADMIN' | 'MEMBER';
export type TaskStatus = 'TODO' | 'IN_PROGRESS' | 'REVIEW' | 'DONE';
export type TaskPriority = 'LOW' | 'MEDIUM' | 'HIGH';

export interface User {
  id: string;
  name: string;
  email: string;
  createdAt?: string;
}

export interface WorkspaceMember {
  id: string;
  role: WorkspaceRole;
  joinedAt: string;
  userId: string;
  workspaceId: string;
  user: User;
}

export interface Workspace {
  id: string;
  name: string;
  description?: string | null;
  slug: string;
  createdAt: string;
  currentUserRole?: WorkspaceRole;
  members?: WorkspaceMember[];
  _count?: {
    members: number;
    tasks: number;
  };
}

export interface Task {
  id: string;
  title: string;
  description?: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate?: string | null;
  createdAt: string;
  workspaceId: string;
  creatorId: string;
  assigneeId?: string | null;
  creator: User;
  assignee?: User | null;
}
