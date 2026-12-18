import type { Route } from 'next';

export type ToolGroupId = 'image' | 'pdf' | 'audio';

export interface ToolGroup {
  id: ToolGroupId;
  label: string;
}

export interface ToolDefinition {
  id: string;
  name: string;
  description: string;
  groupId: ToolGroupId;
  href: Route;
  relatedToolIds?: readonly string[];
}
