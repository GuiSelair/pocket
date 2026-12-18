import type { ToolDefinition, ToolGroupId } from './types';

export const tools: readonly ToolDefinition[] = [];

export function getTool(id: string): ToolDefinition {
  const tool = tools.find((candidate) => candidate.id === id);
  if (!tool) throw new Error(`Unknown tool: ${id}`);
  return tool;
}

export function getToolByHref(href: string): ToolDefinition | undefined {
  return tools.find((tool) => tool.href === href);
}

export function getToolsByGroup(groupId: ToolGroupId): ToolDefinition[] {
  return tools.filter((tool) => tool.groupId === groupId);
}

export function getRelatedTools(id: string): ToolDefinition[] {
  return (getTool(id).relatedToolIds ?? []).map((relatedId) =>
    getTool(relatedId),
  );
}
